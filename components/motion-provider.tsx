"use client";

import { LazyMotion, MotionConfig, domAnimation } from "framer-motion";
import { useSyncExternalStore } from "react";

function subscribe(onChange: () => void) {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-haunt", "data-motion"],
  });
  return () => observer.disconnect();
}

function getSnapshot() {
  const { haunt, motion } = document.documentElement.dataset;
  return `${haunt ?? "full"}|${motion ?? "full"}`;
}

const SERVER_SNAPSHOT = "full|full";

export type AmbientMotion = {
  /** False when haunt intensity is Off: no ambient motion at all. */
  ambient: boolean;
  /** True when Reduce Motion is on (setting or OS): no travel or drifting. */
  reduced: boolean;
  /** True when haunt intensity is Calm: slower, quieter motion. */
  calm: boolean;
};

export function useAmbientMotion(): AmbientMotion {
  const snapshot = useSyncExternalStore(
    subscribe,
    getSnapshot,
    () => SERVER_SNAPSHOT,
  );
  const [haunt, motion] = snapshot.split("|");
  return {
    ambient: haunt !== "off",
    reduced: motion === "reduced",
    calm: haunt === "calm",
  };
}

export function MotionProvider({ children }: { children: React.ReactNode }) {
  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">{children}</MotionConfig>
    </LazyMotion>
  );
}
