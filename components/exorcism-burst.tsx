"use client";

import { m } from "framer-motion";
import { Sparkles } from "lucide-react";

import { useAmbientMotion } from "@/components/motion-provider";
import { getBurstPlan, type BurstMode } from "@/lib/exorcism-burst";

interface ExorcismBurstProps {
  taskId: string;
  xp: number;
}

/**
 * Overlay over the card, loaded lazily on the first exorcise. It is
 * absolutely positioned inside the card (no layout change), pointer-events
 * none and aria-hidden. The wrapper clips to the card box with overflow
 * hidden so particles can never cause page-level horizontal scroll; the
 * wrapper only holds the burst, so button focus rings are not clipped.
 * Only transform and opacity are animated.
 */
export default function ExorcismBurst({ taskId, xp }: ExorcismBurstProps) {
  const { ambient, reduced, calm } = useAmbientMotion();
  const mode: BurstMode = !ambient
    ? "off"
    : reduced
      ? "reduced"
      : calm
        ? "calm"
        : "full";
  const plan = getBurstPlan(taskId, mode);
  const still = plan.particles.length === 0;

  return (
    <div className="exorcism-burst" aria-hidden="true">
      <div className="exorcism-burst__origin">
        <m.span
          className="exorcism-burst__ring"
          initial={{ opacity: still ? 0 : 0.7, scale: still ? 1 : 0.4 }}
          animate={
            still
              ? { opacity: [0, 0.6, 0] }
              : { opacity: 0, scale: calm ? 1.8 : 2.4 }
          }
          transition={{ duration: still ? 0.3 : plan.duration * 0.7, ease: "easeOut" }}
        />
        {plan.particles.map((particle, index) => (
          <m.span
            key={index}
            className={`exorcism-burst__particle exorcism-burst__particle--${particle.tone}`}
            style={{ width: particle.size, height: particle.size }}
            initial={{ opacity: 0, x: 0, y: 0, scale: 0.5 }}
            animate={{
              opacity: [0, 1, 0],
              x: particle.x,
              y: particle.y,
              scale: [0.5, 1, 0.2],
            }}
            transition={{
              duration: plan.duration * 0.75,
              delay: particle.delay,
              ease: "easeOut",
            }}
          />
        ))}
        <m.span
          className="exorcism-burst__xp"
          initial={{ opacity: 0, y: 0 }}
          animate={
            still
              ? { opacity: [0, 1, 0] }
              : { opacity: [0, 1, 1, 0], y: calm ? -22 : -34 }
          }
          transition={{ duration: still ? 0.3 : plan.duration, ease: "easeOut" }}
        >
          <Sparkles aria-hidden="true" />+{xp} XP
        </m.span>
      </div>
    </div>
  );
}
