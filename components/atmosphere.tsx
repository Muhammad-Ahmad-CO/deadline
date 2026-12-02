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

/** Deterministic particle layout: left %, size px, duration s, delay s. */
const PARTICLES = Array.from({ length: 18 }, (_, i) => ({
  left: (i * 37 + 11) % 97,
  size: 2 + ((i * 5) % 4),
  duration: 22 + ((i * 7) % 15),
  delay: -((i * 11) % 30),
}));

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
      <div className="atmo-motes">
        {PARTICLES.map((p, i) => (
          <span
            key={i}
            className="atmo-mote"
            style={{
              left: `${p.left}%`,
              width: p.size,
              height: p.size,
              animationDuration: `${p.duration * speed}s`,
              animationDelay: `${p.delay}s`,
            }}
          />
        ))}
      </div>
      <div className="atmo-grain" />
      <div className="atmo-vignette" />
    </div>
  );
}
