const colorClass = {
  yellow: "cog-color-yellow",
  orange: "cog-color-orange",
  blue: "cog-color-blue",
  green: "cog-color-green",
  rose: "cog-color-rose",
  beige: "cog-color-beige",
  ink: "cog-color-ink",
};

export function ShapeRenderer({ item, compact = false }) {
  if (!item) {
    return <span className="cog-empty-mark">?</span>;
  }

  if (item.group) {
    return (
      <span className="cog-shape-group" data-compact={compact ? "true" : "false"}>
        {item.group.map((part, index) => (
          <ShapeRenderer key={`${part.id || part.shape || part.label}-${index}`} item={part} compact />
        ))}
      </span>
    );
  }

  if (item.label && !item.shape) {
    return <span className="cog-text-visual">{item.label}</span>;
  }

  const count = Math.max(1, Math.min(Number(item.count) || 1, 6));
  const pieces = Array.from({ length: count });

  return (
    <span
      className={`cog-shape-wrap ${positionClass(item.position)}`}
      data-compact={compact ? "true" : "false"}
      aria-hidden="true"
    >
      {pieces.map((_, index) => (
        <span
          key={index}
          className={[
            "cog-shape",
            `cog-shape-${item.shape || "circle"}`,
            colorClass[item.color] || colorClass.beige,
            sizeClass(item.size, compact),
          ].join(" ")}
          style={{ transform: rotationTransform(item.rotation, item.shape) }}
        >
          {item.shape === "arrow" && <ArrowSvg />}
        </span>
      ))}
    </span>
  );
}

function rotationTransform(rotation, shape) {
  const deg = Number(rotation) || 0;
  if (shape === "diamond") return `rotate(${45 + deg}deg)`;
  return deg ? `rotate(${deg}deg)` : undefined;
}

function sizeClass(size, compact) {
  if (compact) return "cog-size-compact";
  if (size === "small") return "cog-size-small";
  if (size === "large") return "cog-size-large";
  return "cog-size-medium";
}

function positionClass(position) {
  if (position === "top") return "cog-position-top";
  if (position === "bottom") return "cog-position-bottom";
  if (position === "left") return "cog-position-left";
  if (position === "right") return "cog-position-right";
  return "";
}

function ArrowSvg() {
  return (
    <svg viewBox="0 0 100 100" width="100%" height="100%" focusable="false">
      <path
        d="M50 8 84 58H63v34H37V58H16L50 8Z"
        fill="currentColor"
        stroke="rgba(59, 50, 40, .24)"
        strokeWidth="6"
        strokeLinejoin="round"
      />
    </svg>
  );
}
