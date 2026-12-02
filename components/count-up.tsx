"use client";

import { useEffect, useRef } from "react";

import { useAmbientMotion } from "@/components/motion-provider";

interface CountUpProps {
  value: number;
  suffix?: string;
  className?: string;
}

/**
 * Always renders the real value as plain text (server and first client
 * render), so a number can never be blank or 0 by mistake. When the value
 * changes after mount, the number gets a short scale pop (transform and
 * opacity only, through the Web Animations API). Reduce Motion and haunt Off
 * skip the pop.
 */
export function CountUp({ value, suffix = "", className = "" }: CountUpProps) {
  const { ambient, reduced } = useAmbientMotion();
  const ref = useRef<HTMLSpanElement>(null);
  const previous = useRef(value);

  useEffect(() => {
    if (previous.current === value) {
      return;
    }
    previous.current = value;
    const node = ref.current;
    if (!node || !ambient || reduced || typeof node.animate !== "function") {
      return;
    }
    node.animate(
      [
        { transform: "scale(1.18)", opacity: 0.6 },
        { transform: "scale(1)", opacity: 1 },
      ],
      { duration: 380, easing: "ease-out" },
    );
  }, [value, ambient, reduced]);

  return (
    <span ref={ref} className={`inline-block tabular-nums ${className}`}>
      {`${value}${suffix}`}
    </span>
  );
}
