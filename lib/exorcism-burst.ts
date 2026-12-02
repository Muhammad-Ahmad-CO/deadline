export type BurstMode = "full" | "calm" | "reduced" | "off";

export interface BurstParticle {
  x: number;
  y: number;
  delay: number;
  size: number;
  tone: "mint" | "violet";
}

export interface BurstPlan {
  particles: BurstParticle[];
  /** Largest distance in px any particle travels from the origin. */
  maxDistance: number;
  /** Total burst length in seconds. */
  duration: number;
}

export const FULL_COUNT = 22;
export const CALM_COUNT = 10;
export const FULL_MAX_DISTANCE = 72;
export const CALM_MAX_DISTANCE = 40;

function hashString(value: string): number {
  let hash = 2166136261;
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

function seededRandom(seed: number): () => number {
  let state = seed || 1;
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Pure and deterministic: the same task id and mode always give the same
 * plan, so rendering never touches Math.random. Reduced and off modes have
 * no particles and no travel (opacity-only glow, handled by the component).
 */
export function getBurstPlan(taskId: string, mode: BurstMode): BurstPlan {
  if (mode === "reduced" || mode === "off") {
    return { particles: [], maxDistance: 0, duration: 0.3 };
  }

  const calm = mode === "calm";
  const count = calm ? CALM_COUNT : FULL_COUNT;
  const maxDistance = calm ? CALM_MAX_DISTANCE : FULL_MAX_DISTANCE;
  const minDistance = maxDistance * 0.55;
  const random = seededRandom(hashString(taskId));
  const particles: BurstParticle[] = [];

  for (let index = 0; index < count; index += 1) {
    const angle = ((index + random() * 0.8) / count) * Math.PI * 2;
    const distance = minDistance + random() * (maxDistance - minDistance);
    particles.push({
      x: Math.round(Math.cos(angle) * distance * 10) / 10,
      y: Math.round(Math.sin(angle) * distance * 10) / 10,
      delay: Math.round(random() * 120) / 1000,
      size: 4 + Math.round(random() * 3),
      tone: index % 2 === 0 ? "mint" : "violet",
    });
  }

  return { particles, maxDistance, duration: calm ? 0.8 : 1.1 };
}
