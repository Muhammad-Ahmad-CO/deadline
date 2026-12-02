import type { Task } from "@/types/task";

/**
 * Graveyard helpers. Pure; no clock access.
 *
 * "On time" matches lib/stats.ts: completed at or before the deadline.
 * The Graveyard ignores the title search and the filter chips on purpose, so
 * it always shows every completed task.
 */
export interface GraveEntry {
  task: Task;
  completedAt: string;
  onTime: boolean;
}

export function getGraveyardEntries(tasks: Task[]): GraveEntry[] {
  return tasks
    .flatMap((task) =>
      task.completedAt
        ? [
            {
              task,
              completedAt: task.completedAt,
              onTime: Date.parse(task.completedAt) <= Date.parse(task.deadline),
            },
          ]
        : [],
    )
    .sort((a, b) => Date.parse(b.completedAt) - Date.parse(a.completedAt));
}

export function formatFinishedDate(completedAt: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(completedAt));
}
