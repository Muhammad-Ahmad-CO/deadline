"use client";

import { m } from "framer-motion";

import { useAmbientMotion } from "@/components/motion-provider";

function FogLayer({
  className,
  duration,
  drift,
  reverse,
}: {
  className: string;
  duration: number;
  drift: boolean;
  reverse?: boolean;
}) {
  return (
    <div className={`atmo-fog ${className}`}>
      <m.div
        className="atmo-fog-track"
        initial={false}
        animate={
          drift
            ? { x: reverse ? ["-50%", "0%"] : ["0%", "-50%"] }
            : { x: reverse ? "-25%" : "0%" }
        }
        transition={
          drift
            ? { duration, ease: "linear", repeat: Infinity }
            : { duration: 0 }
        }
      />
    </div>
  );
}

/** Fixed, non-interactive background: base, ghost glow, fog, grain, vignette. */
export function Atmosphere() {
  const { ambient, reduced, calm } = useAmbientMotion();
  const drift = ambient && !reduced;
  const speed = calm ? 1.8 : 1;

  return (
    <div className="atmo" aria-hidden="true">
      <div className="atmo-base" />
      <div className="atmo-glow" />
      <FogLayer className="atmo-fog-a" duration={80 * speed} drift={drift} />
      <FogLayer
        className="atmo-fog-b"
        duration={110 * speed}
        drift={drift}
        reverse
      />
      <div className="atmo-grain" />
      <div className="atmo-vignette" />
    </div>
  );
}
