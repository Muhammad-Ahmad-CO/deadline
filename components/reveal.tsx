"use client";

import { m } from "framer-motion";
import { useEffect, useRef, useState } from "react";

import { useAmbientMotion } from "@/components/motion-provider";

interface RevealProps {
  id?: string;
  className?: string;
  children: React.ReactNode;
}

/**
 * Fades and lifts a section as it first enters the viewport.
 * Content is visible by default (server render, no JS, Reduce Motion, haunt
 * Off, and anything already on screen at mount). Only sections that start
 * below the fold are hidden, after mount, and revealed once. Opacity and
 * transform only, so nothing shifts layout.
 */
export function Reveal({ id, className, children }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const { ambient, reduced } = useAmbientMotion();
  // "armed": below the fold at mount, so hidden until it scrolls into view.
  const [state, setState] = useState<"visible" | "armed" | "seen">("visible");

  useEffect(() => {
    const node = ref.current;
    if (!node || node.getBoundingClientRect().top <= window.innerHeight) {
      return;
    }
    setState("armed");
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setState("seen");
          observer.disconnect();
        }
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(node);
    // Fail safe: if the observer never fires (some phones), show anyway.
    const fallback = window.setTimeout(() => {
      setState("seen");
      observer.disconnect();
    }, 2500);
    return () => {
      window.clearTimeout(fallback);
      observer.disconnect();
    };
  }, []);

  const hidden = state === "armed" && ambient && !reduced;

  return (
    <m.div
      ref={ref}
      id={id}
      className={className}
      initial={false}
      animate={hidden ? { opacity: 0, y: 16 } : { opacity: 1, y: 0 }}
      transition={hidden ? { duration: 0 } : { duration: 0.5, ease: "easeOut" }}
    >
      {children}
    </m.div>
  );
}
