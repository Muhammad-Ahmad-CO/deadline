import { STAGE_LABELS } from "@/lib/deadlines";
import type { GhostStage } from "@/types/task";

export interface StageEdge {
  /** Solid edge strip colour. */
  color: string;
  /** Text shown in the stage badge. Colour never carries the stage alone. */
  label: string;
}

const EDGE_COLORS: Record<GhostStage, string> = {
  dormant: "#9db2a7",
  whispering: "#b79cff",
  appearing: "#7cffb2",
  haunting: "#ff8f7a",
  overdue: "#ff6b6b",
  exorcised: "#5fd89a",
};

export function getStageEdge(stage: GhostStage): StageEdge {
  return { color: EDGE_COLORS[stage], label: STAGE_LABELS[stage] };
}

export interface MotionPrefs {
  ambient: boolean;
  reduced: boolean;
  calm: boolean;
}

export interface ShakePlan {
  enabled: boolean;
  /** Peak translateX in px. */
  amplitude: number;
  /** A shake plays once every this many seconds. */
  everySeconds: number;
}

const NO_SHAKE: ShakePlan = { enabled: false, amplitude: 0, everySeconds: 0 };

/** Only overdue cards shake, and never under Reduce Motion or haunt Off. */
export function getShakePlan(stage: GhostStage, prefs: MotionPrefs): ShakePlan {
  if (stage !== "overdue" || prefs.reduced || !prefs.ambient) {
    return NO_SHAKE;
  }
  return prefs.calm
    ? { enabled: true, amplitude: 1, everySeconds: 12 }
    : { enabled: true, amplitude: 3, everySeconds: 6 };
}

/** True during the one second of each period in which the shake plays. */
export function isShakeActive(plan: ShakePlan, now: number): boolean {
  if (!plan.enabled) {
    return false;
  }
  return Math.floor(now / 1000) % plan.everySeconds === 0;
}
