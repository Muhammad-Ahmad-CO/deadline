"use client";

import { m } from "framer-motion";
import { useId } from "react";

import { useAmbientMotion } from "@/components/motion-provider";
import type { GhostStage } from "@/types/task";

interface GhostProps {
  stage: GhostStage;
  eyeOffset?: { x: number; y: number };
  className?: string;
  /**
   * "hero" is the bright, glowing, scalable ghost used by the hero and the
   * stage strip. "legacy" is the flat task-card ghost.
   */
  variant?: "legacy" | "hero";
  /** Hero variant only: float, blink and pulse. Off renders a static face. */
  live?: boolean;
}

const STAGE_TONE: Record<GhostStage, { body: string; glow: string }> = {
  dormant: { body: "#b9c9c0", glow: "#9db2a7" },
  whispering: { body: "#b79cff", glow: "#d9c9ff" },
  appearing: { body: "#7cffb2", glow: "#c8ffe0" },
  haunting: { body: "#ff8f7a", glow: "#ffd0c4" },
  overdue: { body: "#ff6b6b", glow: "#ffc2c2" },
  exorcised: { body: "#7cffb2", glow: "#e9fff3" },
};

/** Float period (s) and amplitude (svg units) per stage. */
const FLOAT: Record<GhostStage, { period: number; amp: number }> = {
  dormant: { period: 6, amp: 3 },
  whispering: { period: 5, amp: 5 },
  appearing: { period: 4.4, amp: 7 },
  haunting: { period: 2.8, amp: 8 },
  overdue: { period: 2.2, amp: 9 },
  exorcised: { period: 5.5, amp: 6 },
};

const BODY_PATH =
  "M80 12C45 12 24 40 24 77v77c0 9 9 13 16 7l12-12 14 14a9 9 0 0 0 13 0l13-14 14 14c4 5 11 4 15-1l15-19V77c0-37-21-65-56-65Z";

const FILL_BOX = { transformBox: "fill-box", transformOrigin: "center" } as const;

function HeroGhost({
  stage,
  className = "",
  live = true,
}: Pick<GhostProps, "stage" | "className" | "live">) {
  const { ambient, reduced, calm } = useAmbientMotion();
  const filterId = useId();
  const tone = STAGE_TONE[stage];
  const moving = live && ambient && !reduced;
  const speed = calm ? 1.9 : 1;
  const amp = (calm ? 0.5 : 1) * FLOAT[stage].amp;
  const period = FLOAT[stage].period * speed;
  const loop = { duration: period, repeat: Infinity, ease: "easeInOut" } as const;
  const isSleeping = stage === "dormant";
  const isExorcised = stage === "exorcised";
  const eyeRy = stage === "overdue" ? 18 : 16;

  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`ghost-hero ${className}`.trim()}
      data-stage={stage}
      viewBox="0 0 160 180"
      style={{ overflow: "visible", pointerEvents: "none", height: "auto" }}
    >
      <defs>
        <filter id={filterId} x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation="9" />
        </filter>
      </defs>
      <m.path
        d="M34 160c14 12 79 13 94-1-17 8-77 8-94 1Z"
        fill={tone.body}
        initial={false}
        animate={{ opacity: moving ? [0.2, 0.1, 0.2] : 0.18 }}
        transition={moving ? loop : { duration: 0.2 }}
        style={FILL_BOX}
      />
      <m.g
        initial={false}
        animate={moving ? { y: [0, -amp, 0] } : { y: 0 }}
        transition={moving ? loop : { duration: 0.2 }}
      >
        <m.path
          d={BODY_PATH}
          fill={tone.body}
          filter={`url(#${filterId})`}
          initial={false}
          animate={{
            opacity: moving ? (stage === "dormant" ? [0.25, 0.4, 0.25] : [0.5, 0.85, 0.5]) : 0.55,
          }}
          transition={moving ? loop : { duration: 0.2 }}
        />
        <path
          d={BODY_PATH}
          fill={tone.body}
          fillOpacity={isSleeping ? 0.72 : 0.96}
          stroke="#e9f1ec"
          strokeOpacity={0.35}
          strokeWidth={2}
        />
        <path
          d="M38 81c2-33 18-54 42-54"
          fill="none"
          stroke="#ffffff"
          strokeOpacity={0.35}
          strokeWidth={3}
          strokeLinecap="round"
        />
        <m.g
          key={stage}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.25 }}
        >
          {isSleeping ? (
            <g
              fill="none"
              stroke="#0a100e"
              strokeWidth={5}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M49 79q10 8 20 0" />
              <path d="M91 79q10 8 20 0" />
              <path d="M70 108q10-5 20 0" />
            </g>
          ) : (
            <>
              <m.g
                initial={false}
                animate={moving ? { scaleY: [1, 1, 0.1, 1, 1] } : { scaleY: 1 }}
                transition={
                  moving
                    ? { duration: 4.2 * speed, repeat: Infinity, times: [0, 0.9, 0.94, 0.98, 1] }
                    : { duration: 0.2 }
                }
                style={FILL_BOX}
              >
                {[60, 100].map((cx) => (
                  <g key={cx}>
                    <ellipse cx={cx} cy={80} rx={13} ry={eyeRy} fill="#0a100e" />
                    <m.ellipse
                      cx={cx}
                      cy={80}
                      rx={8}
                      ry={eyeRy - 5}
                      fill={tone.glow}
                      initial={false}
                      animate={{ opacity: moving ? [0.65, 1, 0.65] : 0.9 }}
                      transition={moving ? { ...loop, duration: period * 0.6 } : { duration: 0.2 }}
                      style={FILL_BOX}
                    />
                    <circle cx={cx} cy={81} r={stage === "overdue" ? 5 : 4} fill="#0a100e" />
                  </g>
                ))}
              </m.g>
              {isExorcised ? (
                <path
                  d="M65 108q15 16 30 0"
                  fill="none"
                  stroke="#0a100e"
                  strokeWidth={4}
                  strokeLinecap="round"
                />
              ) : stage === "whispering" ? (
                <ellipse cx={80} cy={111} rx={7} ry={10} fill="#0a100e" />
              ) : stage === "appearing" ? (
                <path
                  d="M67 111q13-7 26 0"
                  fill="none"
                  stroke="#0a100e"
                  strokeWidth={5}
                  strokeLinecap="round"
                />
              ) : (
                <path
                  d="M62 114q6-17 12-5 6-19 12 0 6-12 12 5"
                  fill="none"
                  stroke="#0a100e"
                  strokeWidth={5}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}
            </>
          )}
        </m.g>
        {isSleeping && (
          <g
            fill="none"
            stroke={tone.body}
            strokeWidth={4}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M115 48h17l-17 18h17" />
            <path d="M126 25h12l-12 13h12" />
          </g>
        )}
      </m.g>
    </svg>
  );
}

export function Ghost({
  stage,
  eyeOffset = { x: 0, y: 0 },
  className = "",
  variant = "legacy",
  live = true,
}: GhostProps) {
  if (variant === "hero") {
    return <HeroGhost stage={stage} className={className} live={live} />;
  }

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
