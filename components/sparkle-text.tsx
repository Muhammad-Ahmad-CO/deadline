/**
 * SparkleText
 * Source: Magic UI "Sparkles Text"
 * https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/sparkles-text.tsx
 * Licence: MIT License, Copyright (c) Magic UI
 *
 * Adapted, not copied: the original drives random sparkles from a 100 ms
 * setInterval and animates `left`/`top` with the `motion` package. This version
 * keeps the 4-point star path (MIT) and the scale/rotate/opacity twinkle, but uses
 * fixed positions and a CSS keyframe (transform and opacity only), no timers and
 * no client JS. Recoloured to mint and violet. Sparkles are aria-hidden and the
 * text stays a plain text node. Hidden for Reduce Motion and haunt Off (globals.css).
 */
import type { CSSProperties } from "react";

const STAR =
  "M9.82531 0.843845C10.0553 0.215178 10.9446 0.215178 11.1746 0.843845L11.8618 2.72026C12.4006 4.19229 12.3916 6.39157 13.5 7.5C14.6084 8.60843 16.8077 8.59935 18.2797 9.13822L20.1561 9.82534C20.7858 10.0553 20.7858 10.9447 20.1561 11.1747L18.2797 11.8618C16.8077 12.4007 14.6084 12.3916 13.5 13.5C12.3916 14.6084 12.4006 16.8077 11.8618 18.2798L11.1746 20.1562C10.9446 20.7858 10.0553 20.7858 9.82531 20.1562L9.13819 18.2798C8.59932 16.8077 8.60843 14.6084 7.5 13.5C6.39157 12.3916 4.19225 12.4007 2.72023 11.8618L0.843814 11.1747C0.215148 10.9447 0.215148 10.0553 0.843814 9.82534L2.72023 9.13822C4.19225 8.59935 6.39157 8.60843 7.5 7.5C8.60843 6.39157 8.59932 4.19229 9.13819 2.72026L9.82531 0.843845Z";

const SPARKLES = [
  { x: "-6%", y: "-14%", s: 1, d: "0s", c: "var(--mint)" },
  { x: "42%", y: "-30%", s: 0.7, d: "0.9s", c: "var(--violet)" },
  { x: "96%", y: "-8%", s: 1.1, d: "1.7s", c: "var(--mint)" },
  { x: "70%", y: "78%", s: 0.8, d: "0.4s", c: "var(--violet)" },
  { x: "12%", y: "84%", s: 0.6, d: "1.3s", c: "var(--mint)" },
];

export function SparkleText({ children }: { children: React.ReactNode }) {
  return (
    <span className="sparkle-text">
      {children}
      {SPARKLES.map((sparkle, index) => (
        <svg
          key={index}
          aria-hidden="true"
          className="sparkle-text__star"
          viewBox="0 0 21 21"
          style={
            {
              left: sparkle.x,
              top: sparkle.y,
              "--s": sparkle.s,
              animationDelay: sparkle.d,
              fill: sparkle.c,
            } as CSSProperties
          }
        >
          <path d={STAR} />
        </svg>
      ))}
    </span>
  );
}
