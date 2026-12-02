import type { Task } from "@/types/task";

/**
 * Dashboard definitions. All functions are pure; the current time is injected.
 *
 * - total: every task, active or completed.
 * - overdue: active (not completed) tasks whose deadline is before `now`.
 * - exorcised: completed tasks.
 * - onTimeRate: completed on or before their deadline / completed, as a whole
 *   percentage. `null` when nothing is completed (no data).
 * - currentStreak: completed tasks ordered by completedAt, newest first,
 *   counting consecutive on-time completions until the first late one.
 */
export interface DashboardStats {
  total: number;
  overdue: number;
  exorcised: number;
  onTimeCount: number;
  onTimeRate: number | null;
  currentStreak: number;
}

function isCompletedOnTime(task: Task): boolean {
  return (
    task.completedAt !== null &&
    Date.parse(task.completedAt) <= Date.parse(task.deadline)
  );
}

export function getDashboardStats(tasks: Task[], now: number): DashboardStats {
  const completed = tasks.filter((task) => task.completedAt !== null);
  const onTimeCount = completed.filter(isCompletedOnTime).length;
  const overdue = tasks.filter(
    (task) => task.completedAt === null && Date.parse(task.deadline) < now,
  ).length;

  const newestFirst = [...completed].sort(
    (a, b) => Date.parse(b.completedAt as string) - Date.parse(a.completedAt as string),
  );
  let currentStreak = 0;
  for (const task of newestFirst) {
    if (!isCompletedOnTime(task)) {
      break;
    }
    currentStreak += 1;
  }

  return {
    total: tasks.length,
    overdue,
    exorcised: completed.length,
    onTimeCount,
    onTimeRate:
      completed.length === 0
        ? null
        : Math.round((onTimeCount / completed.length) * 100),
    currentStreak,
  };
}
