"use client";

import { useSpring } from "framer-motion";
import { useEffect, useLayoutEffect, useRef } from "react";

import { useAmbientMotion } from "@/components/motion-provider";

interface CountUpProps {
  value: number;
  suffix?: string;
  className?: string;
}

/**
 * Counts from the number on screen to the new value with a spring on a motion
 * value, writing text into a ref (no React re-render per frame). Jumps straight
 * to the value when Reduce Motion is on or haunt intensity is Off. Screen
 * readers get the final value only, through the sr-only copy, so nothing is
 * announced per tick.
 */
export function CountUp({ value, suffix = "", className = "" }: CountUpProps) {
  const { ambient, reduced } = useAmbientMotion();
  const still = !ambient || reduced;
  const textRef = useRef<HTMLSpanElement>(null);
  const initial = useRef(`${value}${suffix}`);
  // Starts at 0 so the first render counts up.
  const spring = useSpring(still ? value : 0, {
    stiffness: 90,
    damping: 24,
    restDelta: 0.01,
  });

  useLayoutEffect(() => {
    const write = (latest: number) => {
      if (textRef.current) {
        textRef.current.textContent = `${Math.round(latest)}${suffix}`;
      }
    };
    write(spring.get());
    return spring.on("change", write);
  }, [spring, suffix]);

  useEffect(() => {
    if (still) {
      spring.jump(value);
    } else {
      spring.set(value);
    }
  }, [value, still, spring]);

  return (
    <span
      className={`inline-block ${className}`}
      style={{ minWidth: `${String(value).length + suffix.length}ch` }}
    >
      <span ref={textRef} aria-hidden="true" className="inline-block tabular-nums">
        {initial.current}
      </span>
      <span className="sr-only">{`${value}${suffix}`}</span>
    </span>
  );
}
