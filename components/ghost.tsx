import type { GhostStage } from "@/types/task";

interface GhostProps {
  stage: GhostStage;
  eyeOffset?: { x: number; y: number };
  className?: string;
}

export function Ghost({
  stage,
  eyeOffset = { x: 0, y: 0 },
  className = "",
}: GhostProps) {
  const isSleeping = stage === "dormant";
  const isExorcised = stage === "exorcised";
  const tracksPointer = ["appearing", "haunting", "overdue"].includes(stage);
  const pupilX = tracksPointer ? eyeOffset.x : 0;
  const pupilY = tracksPointer ? eyeOffset.y : 0;

  return (
    <svg
      aria-hidden="true"
      className={`ghost ghost--${stage} ${className}`.trim()}
      data-stage={stage}
      viewBox="0 0 160 180"
    >
      <path
        className="ghost__shadow"
        d="M34 160c14 12 79 13 94-1-17 8-77 8-94 1Z"
      />
      <path
        className="ghost__body"
        d="M80 12C45 12 24 40 24 77v77c0 9 9 13 16 7l12-12 14 14a9 9 0 0 0 13 0l13-14 14 14c4 5 11 4 15-1l15-19V77c0-37-21-65-56-65Z"
      />
      <path className="ghost__inner-line" d="M38 81c2-33 18-54 42-54" />

      {isSleeping ? (
        <g className="ghost__face ghost__face--sleeping">
          <path d="M49 79q10 8 20 0" />
          <path d="M91 79q10 8 20 0" />
          <path d="M70 108q10-5 20 0" />
        </g>
      ) : (
        <g className="ghost__face">
          <ellipse className="ghost__eye" cx="60" cy="80" rx="13" ry="16" />
          <ellipse className="ghost__eye" cx="100" cy="80" rx="13" ry="16" />
          <circle
            className="ghost__pupil"
            cx={60 + pupilX}
            cy={80 + pupilY}
            r={stage === "overdue" ? 6 : 5}
          />
          <circle
            className="ghost__pupil"
            cx={100 + pupilX}
            cy={80 + pupilY}
            r={stage === "overdue" ? 6 : 5}
          />
          {isExorcised ? (
            <path
              className="ghost__mouth ghost__mouth--smile"
              d="M65 108q15 16 30 0"
            />
          ) : stage === "whispering" ? (
            <ellipse className="ghost__mouth" cx="80" cy="111" rx="7" ry="10" />
          ) : stage === "appearing" ? (
            <path className="ghost__mouth" d="M67 111q13-7 26 0" />
          ) : (
            <path
              className="ghost__mouth ghost__mouth--haunting"
              d="M62 114q6-17 12-5 6-19 12 0 6-12 12 5"
            />
          )}
        </g>
      )}

      {isSleeping && (
        <g className="ghost__sleep-marks">
          <path d="M115 48h17l-17 18h17" />
          <path d="M126 25h12l-12 13h12" />
        </g>
      )}
      {isExorcised && (
        <g className="ghost__calm-marks">
          <path d="M21 72h13" />
          <path d="M126 57h14" />
          <path d="M118 31v12" />
        </g>
      )}
    </svg>
  );
}
