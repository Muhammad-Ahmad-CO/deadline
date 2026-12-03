import type { GhostStage } from "@/types/task";

/** Active (not exorcised) task id -> current stage. */
export type StageMap = Record<string, GhostStage>;

export type SfxEvent = "whisper" | "moan";

export interface SfxPlan {
  /** At most one transition sound per tick: the most urgent one. */
  event: SfxEvent | null;
  /** True while at least one active task is overdue (drives the drone). */
  drone: boolean;
}

const RANK: Record<GhostStage, number> = {
  dormant: 0,
  whispering: 1,
  appearing: 2,
  haunting: 3,
  overdue: 4,
  exorcised: 5,
};

const EVENT_PRIORITY: Record<SfxEvent, number> = { whisper: 1, moan: 2 };

function eventFor(
  before: GhostStage,
  after: GhostStage,
): SfxEvent | null {
  // Only forward moves count; an edited deadline moving back stays silent.
  if (RANK[after] <= RANK[before]) {
    return null;
  }
  if (after === "whispering") {
    return "whisper";
  }
  if (after === "haunting") {
    return "moan";
  }
  return null;
}

/**
 * Compares the previous tick's stages with the current ones.
 * `previous` is null on the initial load, which never makes a sound.
 * Tasks missing from `previous` (new, imported, restored) are not transitions.
 */
export function planSfx(previous: StageMap | null, current: StageMap): SfxPlan {
  const drone = Object.values(current).some((stage) => stage === "overdue");
  if (!previous) {
    return { event: null, drone };
  }

  let event: SfxEvent | null = null;
  for (const [id, stage] of Object.entries(current)) {
    const before = previous[id];
    if (!before) {
      continue;
    }
    const candidate = eventFor(before, stage);
    if (
      candidate &&
      (!event || EVENT_PRIORITY[candidate] > EVENT_PRIORITY[event])
    ) {
      event = candidate;
    }
  }
  return { event, drone };
}
