import { STAGE_LABELS, getGhostStage } from "@/lib/deadlines";
import type { GhostStage, Task } from "@/types/task";

export interface HeroState {
  stage: GhostStage;
  caption: string;
}

/**
 * Stage and caption for the hero ghost.
 * - Nearest active task decides the stage (completed tasks are ignored).
 * - No active task (no tasks, or all completed) shows the dormant face.
 * - Before the clock is ready (`now` null) shows dormant with a waking caption.
 */
export function getHeroState(tasks: Task[], now: number | null): HeroState {
  if (now === null) {
    return { stage: "dormant", caption: "Waking the clock" };
  }

  let nearest: Task | null = null;
  for (const task of tasks) {
    if (task.completedAt) continue;
    if (!nearest || Date.parse(task.deadline) < Date.parse(nearest.deadline)) {
      nearest = task;
    }
  }

  if (!nearest) {
    return {
      stage: "dormant",
      caption:
        tasks.length > 0
          ? "Dormant. Every ghost is exorcised."
          : "Dormant. No active deadlines.",
    };
  }

  const stage = getGhostStage(nearest, now);
  return { stage, caption: `${STAGE_LABELS[stage]}: ${nearest.title}` };
}
