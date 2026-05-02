export const COGNITIVE_MODES = [
  {
    id: "guided",
    label: "Guiado",
    description: "Con pistas, ejemplos y menos opciones.",
  },
  {
    id: "standard",
    label: "Estándar",
    description: "Desafíos equilibrados con pista opcional.",
  },
  {
    id: "challenge",
    label: "Desafío",
    description: "Más variables, distractores y justificación.",
  },
];

export const COGNITIVE_ACTIVITIES = [
  {
    id: "visual-patterns",
    title: "Patrones visuales",
    skill: "Detección de patrones y razonamiento secuencial.",
    description: "Observa una secuencia y elige la pieza que conserva la regla.",
    tag: "Secuencias",
    visual: "patterns",
    prompt: "Observa la secuencia. ¿Qué figura continúa respetando color y forma?",
    hint: "Busca qué cambia en cada paso y qué se mantiene estable.",
  },
  {
    id: "logic-matrices",
    title: "Matrices lógicas",
    skill: "Comparación de variables y razonamiento abstracto.",
    description: "Compara filas y columnas para completar el conjunto.",
    tag: "Matrices",
    visual: "matrix",
    prompt: "Compara los cambios por fila y columna. Elige la pieza que completa la matriz.",
    hint: "Revisa una variable por vez: forma, color, tamaño o posición.",
  },
  {
    id: "classification",
    title: "Clasificación por criterios",
    skill: "Atención selectiva y comprensión de consignas.",
    description: "Agrupa elementos según una regla visible y descarta distractores.",
    tag: "Criterios",
    visual: "classification",
    prompt: "Selecciona la opción que pertenece al grupo siguiendo el criterio indicado.",
    hint: "Antes de responder, nombra el criterio con tus propias palabras.",
  },
  {
    id: "steps",
    title: "Ordenar pasos",
    skill: "Planificación y secuenciación.",
    description: "Organiza una serie breve antes de tomar una decisión.",
    tag: "Planificación",
    visual: "steps",
    prompt: "Ordena mentalmente los pasos y elige la secuencia más coherente.",
    hint: "Identifica primero el inicio y el resultado final.",
  },
  {
    id: "find-error",
    title: "Detectar el error",
    skill: "Revisión, control lógico y pensamiento crítico.",
    description: "Revisa una serie y localiza el elemento que no cumple la regla.",
    tag: "Revisión",
    visual: "error",
    prompt: "Encuentra la pieza que rompe la regla general del conjunto.",
    hint: "Compara cada elemento con el anterior y el siguiente.",
  },
  {
    id: "switch-rule",
    title: "Cambia la regla",
    skill: "Flexibilidad cognitiva.",
    description: "Alterna entre criterios y ajusta la respuesta cuando cambia la consigna.",
    tag: "Flexibilidad",
    visual: "switch",
    prompt: "Observa la nueva regla y elige la opción que se adapta al cambio.",
    hint: "Deja de usar la regla anterior y verifica solo la consigna actual.",
  },
];

export const SAMPLE_OPTIONS = [
  "Opción A",
  "Opción B",
  "Opción C",
  "Opción D",
];
