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

/** body: pale fill, accent: rim, iris and glow colour. */
const STAGE_TONE: Record<GhostStage, { body: string; accent: string; glow: string }> = {
  dormant: { body: "#dfe8e3", accent: "#9db2a7", glow: "#9db2a7" },
  whispering: { body: "#efe9ff", accent: "#b79cff", glow: "#b79cff" },
  appearing: { body: "#e6fff1", accent: "#7cffb2", glow: "#7cffb2" },
  haunting: { body: "#fff0eb", accent: "#ff8f7a", glow: "#ff8f7a" },
  overdue: { body: "#ffe9e9", accent: "#ff6b6b", glow: "#ff6b6b" },
  exorcised: { body: "#e9fff3", accent: "#7cffb2", glow: "#7cffb2" },
};

const INK = "#0a100e";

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


interface FaceProps {
  stage: GhostStage;
  px?: number;
  py?: number;
  /** Hero only: animate the eyes with a brief Y squash. Rest state is always scaleY 1. */
  blink?: { moving: boolean; duration: number };
}

/**
 * Shared face. Every element is fully opaque with fixed fills (no CSS or
 * animated opacity), so a static render always shows eyes and mouth.
 */
function GhostFace({ stage, px = 0, py = 0, blink }: FaceProps) {
  const tone = STAGE_TONE[stage];
  if (stage === "dormant") {
    return (
      <g fill="none" stroke={INK} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round">
        <path d="M40 78q18 16 36 0" />
        <path d="M84 78q18 16 36 0" />
        <path d="M68 114q12-7 24 0" />
      </g>
    );
  }
  const big = stage === "overdue";
  const ry = big ? 23 : 20;
  const eyes = [58, 102].map((cx) => (
    <g key={cx}>
      <ellipse cx={cx} cy={78} rx={17} ry={ry} fill={INK} />
      <ellipse cx={cx} cy={78} rx={12} ry={ry - 5} fill={tone.accent} />
      <circle cx={cx + px} cy={79 + py} r={big ? 8 : 7} fill={INK} />
      <circle cx={cx + px - 3} cy={75 + py} r={2.6} fill="#ffffff" />
    </g>
  ));
  let mouth;
  if (stage === "exorcised") {
    mouth = <path d="M60 108q20 24 40 0Z" fill={INK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
  } else if (stage === "whispering") {
    mouth = <ellipse cx={80} cy={116} rx={9} ry={12} fill={INK} />;
  } else if (stage === "appearing") {
    mouth = <path d="M64 108q16 22 32 0Z" fill={INK} stroke={INK} strokeWidth={5} strokeLinejoin="round" />;
  } else if (stage === "haunting") {
    mouth = (
      <path
        d="M58 112l8-6 7 10 7-10 7 10 7-10 8 6q-4 22-22 22t-22-22Z"
        fill={INK}
        stroke={INK}
        strokeWidth={4}
        strokeLinejoin="round"
      />
    );
  } else {
    mouth = <ellipse cx={80} cy={120} rx={15} ry={17} fill={INK} />;
  }
  return (
    <>
      {blink ? (
        <m.g
          initial={false}
          animate={blink.moving ? { scaleY: [1, 1, 0.1, 1, 1] } : { scaleY: 1 }}
          transition={
            blink.moving
              ? { duration: blink.duration, repeat: Infinity, times: [0, 0.9, 0.94, 0.98, 1] }
              : { duration: 0.2 }
          }
          style={FILL_BOX}
        >
          {eyes}
        </m.g>
      ) : (
        <g>{eyes}</g>
      )}
      {mouth}
    </>
  );
}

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
          <feGaussianBlur stdDeviation="11" />
        </filter>
      </defs>
      <m.path
        d="M34 160c14 12 79 13 94-1-17 8-77 8-94 1Z"
        fill={tone.accent}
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
          fill={tone.glow}
          filter={`url(#${filterId})`}
          initial={false}
          animate={{
            opacity: moving ? (stage === "dormant" ? [0.4, 0.6, 0.4] : [0.7, 1, 0.7]) : 0.75,
          }}
          transition={moving ? loop : { duration: 0.2 }}
        />
        <path
          d={BODY_PATH}
          fill={tone.body}
          stroke={tone.accent}
          strokeWidth={6}
          strokeLinejoin="round"
        />
        <path
          d="M38 81c2-33 18-54 42-54"
          fill="none"
          stroke="#ffffff"
          strokeWidth={4}
          strokeLinecap="round"
        />
        <GhostFace stage={stage} blink={{ moving, duration: 4.2 * speed }} />
        {isSleeping && (
          <g
            fill="none"
            stroke={tone.accent}
            strokeWidth={5}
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
        style={{ fill: STAGE_TONE[stage].body, stroke: STAGE_TONE[stage].accent }}
        d="M80 12C45 12 24 40 24 77v77c0 9 9 13 16 7l12-12 14 14a9 9 0 0 0 13 0l13-14 14 14c4 5 11 4 15-1l15-19V77c0-37-21-65-56-65Z"
      />
      <path className="ghost__inner-line" d="M38 81c2-33 18-54 42-54" />
      <GhostFace stage={stage} px={pupilX} py={pupilY} />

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
