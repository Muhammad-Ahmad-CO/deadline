"use client";

import { m } from "framer-motion";

import { useAmbientMotion } from "@/components/motion-provider";
import { CountUp } from "@/components/count-up";

interface ProgressRingProps {
  /** Whole percentage, or null when nothing has been completed yet. */
  rate: number | null;
  fraction: number;
}

/**
 * On-time ring. The arc animates `pathLength`, an SVG stroke property rather
 * than a layout one: it only repaints this small SVG and never moves layout,
 * and it is the cheapest way to draw a partial arc. Reduce Motion or haunt Off
 * draws the final arc at once.
 */
export function ProgressRing({ rate, fraction }: ProgressRingProps) {
  const { ambient, reduced } = useAmbientMotion();
  const still = !ambient || reduced;

  return (
    <div
      className="relative size-24 shrink-0 sm:size-28"
      role="img"
      aria-label={
        rate === null ? "On-time rate: no data yet" : `On-time rate ${rate} percent`
      }
    >
      <svg viewBox="0 0 100 100" className="size-full" aria-hidden="true" focusable="false">
        <circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="var(--line)"
          strokeWidth="8"
        />
        <m.circle
          cx="50"
          cy="50"
          r="42"
          fill="none"
          stroke="var(--mint)"
          strokeWidth="8"
          strokeLinecap="round"
          transform="rotate(-90 50 50)"
          style={{ filter: "drop-shadow(0 0 4px rgb(124 255 178 / 55%))" }}
          initial={{ pathLength: still ? fraction : 0, opacity: fraction > 0 ? 1 : 0 }}
          animate={{ pathLength: fraction, opacity: fraction > 0 ? 1 : 0 }}
          transition={{ duration: still ? 0 : 1.1, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center px-3 text-center">
        {rate === null ? (
          <span className="font-heading text-xs leading-tight text-muted-foreground">
            No data yet
          </span>
        ) : (
          <CountUp
            value={rate}
            suffix="%"
            className="font-heading text-2xl leading-none text-foreground sm:text-3xl"
          />
        )}
      </div>
    </div>
  );
}
