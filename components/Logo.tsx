interface LogoProps {
  size?: number;
  iconOnly?: boolean;
  /** "onDark" keeps the mark light on an ink-dark panel in both themes. */
  tone?: "default" | "onDark";
  className?: string;
}

/** A folded resume sheet with a red-pen tick, and a serif wordmark. */
export function Logo({ size = 32, iconOnly = false, tone = "default", className }: LogoProps) {
  const onDark = tone === "onDark";
  const sheet = onDark ? "#F6F1E7" : "var(--card)";
  const ink = onDark ? "#F6F1E7" : "var(--foreground)";
  const lines = onDark ? "#2A1E20" : "var(--foreground)";
  const pen = onDark ? "#E6CF9E" : "var(--primary)";
  return (
    <span
      role="img"
      aria-label="ResuFit"
      className={`inline-flex max-w-full items-center gap-2 ${className ?? ""}`}
    >
      <svg
        aria-hidden="true"
        focusable="false"
        width={size}
        height={size}
        viewBox="0 0 120 120"
        className="shrink-0"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M24 10 H76 L98 32 V106 Q98 110 94 110 H24 Q20 110 20 106 V14 Q20 10 24 10 Z"
          fill={sheet}
          stroke={ink}
          strokeWidth="7"
          strokeLinejoin="round"
        />
        <path d="M76 10 V32 H98" fill="none" stroke={ink} strokeWidth="7" strokeLinejoin="round" />
        <g stroke={lines} strokeWidth="7" strokeLinecap="round" opacity="0.85">
          <line x1="34" y1="34" x2="62" y2="34" />
          <line x1="34" y1="50" x2="80" y2="50" />
          <line x1="34" y1="66" x2="58" y2="66" />
        </g>
        <path
          d="M44 84 L62 100 L112 46"
          fill="none"
          stroke={pen}
          strokeWidth="12"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {!iconOnly && (
        <span
          className="whitespace-nowrap font-display font-semibold"
          style={{ fontSize: size * 0.78, letterSpacing: "-0.03em", color: ink, lineHeight: 1 }}
        >
          Resu<span className="italic" style={{ color: pen }}>fit</span>
        </span>
      )}
    </span>
  );
}
