import { useEffect, useMemo, useState } from "react";
import { ShapeRenderer } from "./components/cognitive/ShapeRenderer.jsx";
import { getChallengesForActivity } from "./data/cognitiveChallenges.js";
import {
  COGNITIVE_ACTIVITIES,
  COGNITIVE_MODES,
} from "./cognitiveData.js";
import "./cognitive.css";

const STORAGE_KEY = "cognitive_progress_v1";
const TOTAL_LEVELS = 10;

export function CognitiveLab({ onBackHome }) {
  const [modeId, setModeId] = useState("standard");
  const [activeActivity, setActiveActivity] = useState(null);
  const [progress, setProgress] = useState(loadProgress);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {}
  }, [progress]);

  const selectedMode = useMemo(
    () => COGNITIVE_MODES.find((mode) => mode.id === modeId) || COGNITIVE_MODES[1],
    [modeId]
  );

  const updateGameProgress = (gameId, updater) => {
    setProgress((current) => {
      const game = normalizeGameProgress(current.games?.[gameId]);
      return {
        ...current,
        games: {
          ...current.games,
          [gameId]: updater(game),
        },
      };
    });
  };

  if (activeActivity) {
    return (
      <CognitiveActivityShell
        activity={activeActivity}
        mode={selectedMode}
        progress={normalizeGameProgress(progress.games?.[activeActivity.id])}
        updateProgress={(updater) => updateGameProgress(activeActivity.id, updater)}
        onBackLab={() => setActiveActivity(null)}
        onBackHome={onBackHome}
      />
    );
  }

  return (
    <main className="cognitive-screen">
      <div className="cognitive-shell">
        <CognitiveHeader onBackHome={onBackHome} />

        <CognitiveModeSelector
          modes={COGNITIVE_MODES}
          selectedModeId={modeId}
          onSelectMode={setModeId}
        />

        <section className="activity-section" aria-labelledby="activity-list-title">
          <div>
            <div className="cognitive-label">Actividades</div>
            <h2 id="activity-list-title" className="activity-title">
              Elegí un desafío para iniciar
            </h2>
          </div>

          <div className="activity-grid">
            {COGNITIVE_ACTIVITIES.map((activity) => (
              <CognitiveActivityCard
                key={activity.id}
                activity={activity}
                progress={normalizeGameProgress(progress.games?.[activity.id])}
                onStart={() => setActiveActivity(activity)}
              />
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}

function CognitiveHeader({ onBackHome }) {
  return (
    <header className="cognitive-top">
      <div>
        <div className="cognitive-kicker">Entrenamiento cognitivo</div>
        <h1 className="cognitive-title">Laboratorio de lógica</h1>
        <p className="cognitive-subtitle">
          Desafíos visuales para observar, comparar, clasificar y planificar.
        </p>
      </div>

      <button className="cognitive-button quiet" onClick={onBackHome}>
        <span aria-hidden="true">←</span>
        Volver al inicio
      </button>
    </header>
  );
}

function CognitiveModeSelector({ modes, selectedModeId, onSelectMode }) {
  return (
    <section className="mode-selector" aria-labelledby="mode-selector-title">
      <div>
        <div className="cognitive-label">Modo de trabajo</div>
        <h2 id="mode-selector-title" className="activity-title">
          Ajustá el acompañamiento
        </h2>
      </div>

      <div className="mode-grid" role="radiogroup" aria-label="Modo de entrenamiento">
        {modes.map((mode) => {
          const isActive = selectedModeId === mode.id;
          return (
            <button
              key={mode.id}
              className={`mode-option${isActive ? " is-active" : ""}`}
              onClick={() => onSelectMode(mode.id)}
              role="radio"
              aria-checked={isActive}
            >
              <span className="mode-title-row">
                <span className="mode-title">{mode.label}</span>
                <span className="mode-dot" aria-hidden="true" />
              </span>
              <span className="mode-description">{mode.description}</span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

function CognitiveActivityCard({ activity, progress, onStart }) {
  const stats = getProgressStats(progress);
  const nextLevel = Math.min(progress.currentLevel + 1, TOTAL_LEVELS);

  return (
    <article className="activity-card">
      <div className="activity-card-head">
        <h3 className="activity-title">{activity.title}</h3>
        <span className="activity-tag">{activity.tag}</span>
      </div>

      <CognitiveVisualPreview type={activity.visual} />

      <p className="activity-skill">{activity.skill}</p>
      <p className="activity-description">{activity.description}</p>

      <div className="mini-progress" aria-label={`Progreso de ${activity.title}`}>
        <span>Nivel {String(nextLevel).padStart(2, "0")} / 10</span>
        <span>{stats.completedCount} completados</span>
      </div>

      <button className="cognitive-button primary" onClick={onStart}>
        Comenzar
      </button>
    </article>
  );
}

function CognitiveActivityShell({ activity, mode, progress, updateProgress, onBackLab, onBackHome }) {
  const challenges = useMemo(() => getChallengesForActivity(activity.id), [activity.id]);
  const [levelIndex, setLevelIndex] = useState(() =>
    Math.max(0, Math.min(TOTAL_LEVELS - 1, progress.currentLevel || 0))
  );
  const levelData = challenges[levelIndex] || challenges[0];
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [selectedMany, setSelectedMany] = useState([]);
  const [orderedIds, setOrderedIds] = useState(() => getInitialOrder(levelData));
  const [selectedJustification, setSelectedJustification] = useState(null);
  const [showHint, setShowHint] = useState(false);
  const [hintUsed, setHintUsed] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [feedback, setFeedback] = useState(initialFeedback());
  const [canAdvance, setCanAdvance] = useState(false);

  useEffect(() => {
    setSelectedAnswer(null);
    setSelectedMany([]);
    setOrderedIds(getInitialOrder(levelData));
    setSelectedJustification(null);
    setShowHint(false);
    setHintUsed(false);
    setAttempts(0);
    setFeedback(initialFeedback());
    setCanAdvance(false);
  }, [levelData?.id]);

  useEffect(() => {
    updateProgress((game) => ({
      ...game,
      currentLevel: Math.max(0, Math.min(TOTAL_LEVELS - 1, levelIndex)),
    }));
  }, [levelIndex]);

  const visibleOptions = useMemo(
    () => getVisibleOptions(levelData, mode),
    [levelData, mode]
  );
  const justificationNeeded = mode.id === "challenge" && levelData.requiresJustification;
  const showRule = mode.id !== "challenge" || levelData.gameType === "switch-rule" || levelData.answerType === "order";
  const stats = getProgressStats(progress);
  const completedEntry = progress.completed?.[levelData.level];

  const handleHint = () => {
    setShowHint((value) => !value);
    if (!hintUsed) {
      setHintUsed(true);
      updateProgress((game) => ({
        ...game,
        hints: { ...game.hints, [levelData.level]: true },
      }));
    }
  };

  const handleConfirm = () => {
    const hasAnswer = hasSelectedAnswer(levelData, selectedAnswer, selectedMany, orderedIds);
    if (!hasAnswer) {
      setFeedback({
        kind: "neutral",
        title: "Falta una respuesta.",
        body: "Seleccioná una opción o completá el orden antes de confirmar.",
      });
      return;
    }

    if (justificationNeeded && !selectedJustification) {
      setFeedback({
        kind: "neutral",
        title: "Falta la justificación.",
        body: "En modo Desafío este nivel pide elegir también la regla usada.",
      });
      return;
    }

    const nextAttempts = attempts + 1;
    const answerCorrect = validateAnswer(levelData, {
      selectedAnswer,
      selectedMany,
      orderedIds,
      visibleOptions,
    });
    const justificationCorrect =
      !justificationNeeded || selectedJustification === levelData.correctJustification;
    const fullyCorrect = answerCorrect && justificationCorrect;
    const partial = answerCorrect && !justificationCorrect;

    setAttempts(nextAttempts);
    setCanAdvance(fullyCorrect);

    if (fullyCorrect) {
      setFeedback({
        kind: "correct",
        title: "Respuesta correcta.",
        body: levelData.explanation,
      });
      updateProgress((game) => markCompleted(game, levelData, {
        attempts: nextAttempts,
        hintUsed,
        mode: mode.id,
      }));
      return;
    }

    if (partial) {
      setFeedback({
        kind: "partial",
        title: "Respuesta parcialmente correcta.",
        body: "Elegiste la respuesta principal correcta, pero la regla marcada no explica completamente el patrón. Revisá la justificación y volvé a confirmar.",
      });
      updateProgress((game) => recordAttempt(game, levelData, nextAttempts));
      return;
    }

    setFeedback({
      kind: "review",
      title: "Revisemos.",
      body: `${levelData.commonMistake} ${levelData.explanation}`,
    });
    updateProgress((game) => recordAttempt(game, levelData, nextAttempts));
  };

  const handleReset = () => {
    setSelectedAnswer(null);
    setSelectedMany([]);
    setOrderedIds(getInitialOrder(levelData));
    setSelectedJustification(null);
    setShowHint(false);
    setHintUsed(false);
    setAttempts(0);
    setFeedback({
      kind: "neutral",
      title: "Nivel reiniciado.",
      body: "La selección se limpió. Podés resolverlo otra vez.",
    });
    setCanAdvance(false);
  };

  const goNext = () => {
    if (!canAdvance) return;
    if (levelIndex < challenges.length - 1) {
      setLevelIndex((value) => value + 1);
    }
  };

  const restartGame = () => {
    updateProgress((game) => ({
      ...game,
      currentLevel: 0,
    }));
    setLevelIndex(0);
  };

  const resetGameProgress = () => {
    updateProgress(() => normalizeGameProgress());
    setLevelIndex(0);
  };

  return (
    <main className="cognitive-screen">
      <div className="cognitive-shell">
        <header className="cognitive-top">
          <div>
            <div className="cognitive-kicker">
              {activity.title} · nivel {String(levelData.level).padStart(2, "0")} / {TOTAL_LEVELS}
            </div>
            <h1 className="cognitive-title">{levelData.title}</h1>
            <p className="cognitive-subtitle">{levelData.prompt}</p>
          </div>

          <div className="activity-actions">
            <button className="cognitive-button quiet" onClick={onBackLab}>
              <span aria-hidden="true">←</span>
              Volver al laboratorio
            </button>
            <button className="cognitive-button" onClick={onBackHome}>
              Volver al inicio
            </button>
          </div>
        </header>

        <section className="activity-shell" aria-label={`Actividad ${activity.title}`}>
          <aside className="activity-info">
            <div className="activity-meta">
              <span className="mode-pill">Modo: {mode.label}</span>
              <span className="activity-tag">{difficultyLabel(levelData.difficultyBand)}</span>
              {completedEntry && <span className="activity-tag">Completado</span>}
            </div>

            <CognitiveProgress stats={stats} currentLevel={levelData.level} />

            <div>
              <div className="cognitive-label">Habilidad entrenada</div>
              <p className="activity-skill">{levelData.skill}</p>
            </div>

            <div>
              <div className="cognitive-label">Consigna</div>
              <p className="activity-prompt">{levelData.prompt}</p>
            </div>

            <div className="rule-box">
              <div className="cognitive-label">Regla</div>
              <p>{showRule ? levelData.visibleRule : "Deducila observando el material."}</p>
            </div>

            {showHint && (
              <div className="feedback-box hint-box" role="status">
                <strong>Pista:</strong> {levelData.hint}
              </div>
            )}

            <div className="activity-actions">
              <button className="cognitive-button" onClick={restartGame}>
                Repetir desde nivel 1
              </button>
              <button className="cognitive-button quiet" onClick={resetGameProgress}>
                Reiniciar juego
              </button>
            </div>
          </aside>

          <div className="activity-workspace">
            <ExerciseVisual level={levelData} mode={mode} visibleOptions={visibleOptions} />

            <AnswerInteraction
              level={levelData}
              options={visibleOptions}
              selectedAnswer={selectedAnswer}
              setSelectedAnswer={setSelectedAnswer}
              selectedMany={selectedMany}
              setSelectedMany={setSelectedMany}
              orderedIds={orderedIds}
              setOrderedIds={setOrderedIds}
            />

            {justificationNeeded && (
              <JustificationSelector
                level={levelData}
                selectedJustification={selectedJustification}
                onSelect={setSelectedJustification}
              />
            )}

            <div className="activity-actions">
              <button className="cognitive-button primary" onClick={handleConfirm}>
                Confirmar
              </button>
              <button className="cognitive-button soft" onClick={handleHint}>
                Pista
              </button>
              <button className="cognitive-button quiet" onClick={handleReset}>
                Reiniciar
              </button>
              <button
                className="cognitive-button"
                onClick={goNext}
                disabled={!canAdvance || levelIndex >= challenges.length - 1}
                aria-disabled={!canAdvance || levelIndex >= challenges.length - 1}
              >
                {levelIndex >= challenges.length - 1 ? "Juego completo" : "Siguiente nivel"}
              </button>
              <button className="cognitive-button" onClick={onBackLab}>
                Volver al laboratorio
              </button>
            </div>

            <CognitiveFeedback feedback={feedback} attempts={attempts} hintUsed={hintUsed} />
          </div>
        </section>
      </div>
    </main>
  );
}

function CognitiveProgress({ stats, currentLevel }) {
  return (
    <div className="progress-panel">
      <div className="progress-head">
        <span>Nivel actual {String(currentLevel).padStart(2, "0")}</span>
        <span>{stats.percent}%</span>
      </div>
      <div className="progress-track" aria-hidden="true">
        <span style={{ width: `${stats.percent}%` }} />
      </div>
      <div className="progress-grid">
        <span>Completados: {stats.completedCount}/10</span>
        <span>Correctas: {stats.correctCount}</span>
        <span>Intentos: {stats.attempts}</span>
        <span>Pistas: {stats.hintsUsed}</span>
      </div>
    </div>
  );
}

function ExerciseVisual({ level, visibleOptions }) {
  const data = level.visualData;

  if (data.kind === "matrix") {
    return (
      <div className="visual-preview large exercise-preview">
        <div className="matrix-grid exercise-matrix">
          {data.cells.map((cell, index) => (
            <div key={index} className={`matrix-cell${cell ? "" : " empty"}`}>
              <ShapeRenderer item={cell} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (data.kind === "classification") {
    return (
      <div className="visual-preview large exercise-preview">
        <div className="exercise-rule-layout">
          {data.model && (
            <div className="model-card">
              <span>Modelo</span>
              <ShapeRenderer item={data.model} />
            </div>
          )}
          <div className="exercise-option-row">
            {visibleOptions.map((opt) => (
              <div key={opt.id} className="exercise-token">
                <ShapeRenderer item={opt.visual} />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (data.kind === "steps") {
    return (
      <div className="visual-preview large exercise-preview">
        <div className="step-preview-text">
          <div className="cognitive-label">Secuencia</div>
          <p>Ordená las tarjetas con los botones subir y bajar. No hace falta arrastrar.</p>
        </div>
      </div>
    );
  }

  if (data.kind === "error-list") {
    return (
      <div className="visual-preview large exercise-preview">
        <div className="error-list-preview">
          {data.items.map((entry, index) => (
            <div key={entry.id} className="error-token">
              <span>{index + 1}</span>
              <ShapeRenderer item={entry.visual} />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (data.kind === "rule-switch") {
    return (
      <div className="visual-preview large exercise-preview">
        <div className="rule-switch-preview">
          <div className="switch-alert">ATENCIÓN: la regla cambió.</div>
          <div className="switch-rule-line">
            <span>{data.previousRule}</span>
            <span>{data.newRule}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="visual-preview large exercise-preview">
      <div className="sequence-preview">
        {data.items.map((entry, index) => (
          <div key={index} className={`sequence-token${entry ? "" : " missing"}`}>
            <ShapeRenderer item={entry} />
          </div>
        ))}
      </div>
    </div>
  );
}

function AnswerInteraction({
  level,
  options,
  selectedAnswer,
  setSelectedAnswer,
  selectedMany,
  setSelectedMany,
  orderedIds,
  setOrderedIds,
}) {
  if (level.answerType === "order") {
    const steps = level.visualData.steps;
    const orderedSteps = orderedIds.map((id) => steps.find((entry) => entry.id === id)).filter(Boolean);

    return (
      <div className="order-list" aria-label="Orden de pasos">
        {orderedSteps.map((entry, index) => (
          <div key={entry.id} className="order-card">
            <span className="order-index">{index + 1}</span>
            <span>{entry.text}</span>
            <div className="order-controls">
              <button
                className="order-button"
                onClick={() => setOrderedIds(moveItem(orderedIds, index, -1))}
                disabled={index === 0}
              >
                Subir
              </button>
              <button
                className="order-button"
                onClick={() => setOrderedIds(moveItem(orderedIds, index, 1))}
                disabled={index === orderedSteps.length - 1}
              >
                Bajar
              </button>
            </div>
          </div>
        ))}
      </div>
    );
  }

  const isMulti = level.answerType === "multi";

  return (
    <div className="answer-grid" role={isMulti ? "group" : "radiogroup"} aria-label="Opciones de respuesta">
      {options.map((opt) => {
        const isSelected = isMulti
          ? selectedMany.includes(opt.id)
          : selectedAnswer === opt.id;

        return (
          <button
            key={opt.id}
            className={`answer-option${isSelected ? " is-selected" : ""}`}
            onClick={() => {
              if (isMulti) {
                setSelectedMany((current) =>
                  current.includes(opt.id)
                    ? current.filter((id) => id !== opt.id)
                    : [...current, opt.id]
                );
              } else {
                setSelectedAnswer(opt.id);
              }
            }}
            role={isMulti ? "checkbox" : "radio"}
            aria-checked={isSelected}
          >
            <span className="answer-mark" aria-hidden="true" />
            {opt.visual && (
              <span className="answer-visual">
                <ShapeRenderer item={opt.visual} compact />
              </span>
            )}
            <span>{opt.label}</span>
          </button>
        );
      })}
    </div>
  );
}

function JustificationSelector({ level, selectedJustification, onSelect }) {
  return (
    <div className="justification-panel">
      <div>
        <div className="cognitive-label">Justificación</div>
        <p>Elegí la regla que usaste para responder.</p>
      </div>
      <div className="answer-grid" role="radiogroup" aria-label="Opciones de justificación">
        {level.justificationOptions.map((opt) => {
          const isSelected = selectedJustification === opt.id;
          return (
            <button
              key={opt.id}
              className={`answer-option${isSelected ? " is-selected" : ""}`}
              role="radio"
              aria-checked={isSelected}
              onClick={() => onSelect(opt.id)}
            >
              <span className="answer-mark" aria-hidden="true" />
              <span>{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CognitiveFeedback({ feedback, attempts, hintUsed }) {
  return (
    <div className={`feedback-box ${feedback.kind ? `is-${feedback.kind}` : ""}`} role="status">
      <strong>{feedback.title}</strong>
      <span> {feedback.body}</span>
      <div className="feedback-meta">
        Intentos de este nivel: {attempts}
        {hintUsed ? " · pista usada" : ""}
      </div>
    </div>
  );
}

function CognitiveVisualPreview({ type, large = false }) {
  const className = `visual-preview${large ? " large" : ""}`;

  if (type === "matrix") {
    return (
      <div className={className} aria-hidden="true">
        <div className="matrix-grid">
          <VisualMatrixCell shape="circle" />
          <VisualMatrixCell shape="square" />
          <VisualMatrixCell shape="diamond" />
          <VisualMatrixCell shape="square" />
          <VisualMatrixCell shape="diamond" />
          <VisualMatrixCell shape="circle" />
          <VisualMatrixCell shape="diamond" />
          <VisualMatrixCell shape="circle" />
          <div className="matrix-cell empty">?</div>
        </div>
      </div>
    );
  }

  if (type === "classification") {
    return (
      <div className={className} aria-hidden="true">
        <div className="visual-cluster">
          <div className="criteria-card"><span className="shape circle" /></div>
          <div className="criteria-card"><span className="shape circle" /></div>
          <div className="criteria-card"><span className="shape square" /></div>
          <div className="criteria-card"><span className="shape circle" /></div>
        </div>
      </div>
    );
  }

  if (type === "steps") {
    return (
      <div className={className} aria-hidden="true">
        <div className="step-row">
          <span className="step-chip">2</span>
          <span className="visual-arrow">→</span>
          <span className="step-chip">1</span>
          <span className="visual-arrow">→</span>
          <span className="step-chip">3</span>
        </div>
      </div>
    );
  }

  if (type === "error") {
    return (
      <div className={className} aria-hidden="true">
        <div className="visual-row">
          <span className="shape square" />
          <span className="shape square" />
          <span className="shape square error-marker" />
          <span className="shape square" />
        </div>
      </div>
    );
  }

  if (type === "switch") {
    return (
      <div className={className} aria-hidden="true">
        <div className="switch-row">
          <span className="switch-rule-card">Regla A</span>
          <span className="visual-arrow">→</span>
          <span className="switch-rule-card">Regla B</span>
          <span className="shape diamond" />
        </div>
      </div>
    );
  }

  return (
    <div className={className} aria-hidden="true">
      <div className="visual-row">
        <span className="shape circle" />
        <span className="shape square" />
        <span className="shape circle" />
        <span className="shape square" />
        <span className="shape triangle" />
      </div>
    </div>
  );
}

function VisualMatrixCell({ shape }) {
  return (
    <div className="matrix-cell">
      <span className={`shape ${shape}`} />
    </div>
  );
}

function loadProgress() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || "null");
    if (raw && typeof raw === "object") return { games: raw.games || {} };
  } catch {}
  return { games: {} };
}

function normalizeGameProgress(game = {}) {
  return {
    currentLevel: Number.isFinite(game.currentLevel) ? game.currentLevel : 0,
    completed: game.completed || {},
    attempts: game.attempts || {},
    hints: game.hints || {},
  };
}

function getProgressStats(progress) {
  const completedEntries = Object.values(progress.completed || {});
  const completedCount = completedEntries.length;
  const attempts = Object.values(progress.attempts || {}).reduce((sum, value) => sum + (Number(value) || 0), 0);
  const hintsUsed = Object.keys(progress.hints || {}).length;

  return {
    completedCount,
    correctCount: completedEntries.filter((entry) => entry.correct).length,
    attempts,
    hintsUsed,
    percent: Math.round((completedCount / TOTAL_LEVELS) * 100),
  };
}

function initialFeedback() {
  return {
    kind: "neutral",
    title: "Feedback preparado.",
    body: "Confirmá una respuesta para ver una explicación.",
  };
}

function difficultyLabel(band) {
  if (band === "entrada") return "Inicio";
  if (band === "media") return "Práctica";
  return "Integración";
}

function getInitialOrder(levelData) {
  if (levelData?.answerType !== "order") return [];
  return levelData.visualData.initialOrder || levelData.visualData.steps.map((entry) => entry.id);
}

function getBaseOptions(levelData) {
  if (levelData.answerType === "multi" && levelData.options) return levelData.options;
  if (levelData.answerType === "multi" && levelData.visualData.items) return levelData.visualData.items;
  return levelData.options || [];
}

function getVisibleOptions(levelData, mode) {
  const baseOptions = getBaseOptions(levelData);
  if (levelData.answerType === "order") return [];
  if (mode.id === "challenge") return baseOptions;

  const filtered = baseOptions.filter((opt) => !opt.challengeOnly);
  const answerIds = Array.isArray(levelData.correctAnswer)
    ? levelData.correctAnswer
    : [levelData.correctAnswer];
  const limit = mode.id === "guided"
    ? guidedLimit(levelData, filtered.length, answerIds.length)
    : Math.min(levelData.standardOptionCount || 4, filtered.length);

  return ensureAnswersVisible(filtered, answerIds, limit);
}

function guidedLimit(levelData, optionCount, answerCount) {
  if (levelData.answerType === "multi") {
    return Math.min(optionCount, Math.max(answerCount + 2, 4));
  }
  return Math.min(levelData.guidedOptionCount || 3, optionCount);
}

function ensureAnswersVisible(options, answerIds, limit) {
  const next = options.slice(0, limit);
  for (const answerId of answerIds) {
    if (!next.some((opt) => opt.id === answerId)) {
      const answer = options.find((opt) => opt.id === answerId);
      if (answer) {
        if (next.length >= limit) next[next.length - 1] = answer;
        else next.push(answer);
      }
    }
  }

  const seen = new Set();
  return next.filter((opt) => {
    if (seen.has(opt.id)) return false;
    seen.add(opt.id);
    return true;
  });
}

function hasSelectedAnswer(levelData, selectedAnswer, selectedMany, orderedIds) {
  if (levelData.answerType === "single") return Boolean(selectedAnswer);
  if (levelData.answerType === "multi") return selectedMany.length > 0;
  if (levelData.answerType === "order") return orderedIds.length === levelData.correctAnswer.length;
  return false;
}

function validateAnswer(levelData, { selectedAnswer, selectedMany, orderedIds, visibleOptions }) {
  if (levelData.answerType === "single") return selectedAnswer === levelData.correctAnswer;

  if (levelData.answerType === "multi") {
    const visibleIds = new Set(visibleOptions.map((opt) => opt.id));
    const correctVisible = levelData.correctAnswer.filter((id) => visibleIds.has(id));
    return sameSet(selectedMany, correctVisible);
  }

  if (levelData.answerType === "order") {
    return sameOrder(orderedIds, levelData.correctAnswer);
  }

  return false;
}

function sameSet(a, b) {
  if (a.length !== b.length) return false;
  const set = new Set(a);
  return b.every((value) => set.has(value));
}

function sameOrder(a, b) {
  if (a.length !== b.length) return false;
  return a.every((value, index) => value === b[index]);
}

function moveItem(ids, index, direction) {
  const target = index + direction;
  if (target < 0 || target >= ids.length) return ids;
  const next = ids.slice();
  [next[index], next[target]] = [next[target], next[index]];
  return next;
}

function recordAttempt(game, levelData, attempts) {
  return {
    ...game,
    attempts: {
      ...game.attempts,
      [levelData.level]: Math.max(Number(game.attempts[levelData.level]) || 0, attempts),
    },
  };
}

function markCompleted(game, levelData, { attempts, hintUsed, mode }) {
  const nextLevel = Math.min(TOTAL_LEVELS - 1, levelData.level);
  return {
    ...recordAttempt(game, levelData, attempts),
    currentLevel: Math.max(game.currentLevel || 0, nextLevel),
    completed: {
      ...game.completed,
      [levelData.level]: {
        correct: true,
        perfect: attempts === 1 && !hintUsed,
        attempts,
        hintUsed,
        mode,
        completedAt: new Date().toISOString(),
      },
    },
  };
}
