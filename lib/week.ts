import type { Task } from "@/types/task";

export type DayUrgency = "none" | "overdue" | "active" | "done";

export interface WeekDay {
  /** Local calendar day, YYYY-MM-DD. */
  key: string;
  weekday: string;
  dateLabel: string;
  fullLabel: string;
  isToday: boolean;
  count: number;
  urgency: DayUrgency;
}

export const WEEK_LENGTH = 7;

export function dayKey(date: Date): string {
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${date.getFullYear()}-${month}-${day}`;
}

export function taskDayKey(task: Task): string {
  return dayKey(new Date(task.deadline));
}

/** Filter helper: does the task fall due on the given local day? */
export function matchesDay(task: Task, day: string | null): boolean {
  return day === null || taskDayKey(task) === day;
}

function startOfDay(now: number): Date {
  const date = new Date(now);
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

/**
 * Seven local days starting today. Urgency per day:
 * overdue = an active task on that day is already past its deadline,
 * active = at least one active task is still due, done = every task is exorcised.
 */
export function getWeekDays(tasks: Task[], now: number): WeekDay[] {
  const start = startOfDay(now);
  const byDay = new Map<string, Task[]>();
  for (const task of tasks) {
    const key = taskDayKey(task);
    byDay.set(key, [...(byDay.get(key) ?? []), task]);
  }

  return Array.from({ length: WEEK_LENGTH }, (_, offset) => {
    // new Date(y, m, d + n) stays on local calendar days across DST changes.
    const date = new Date(
      start.getFullYear(),
      start.getMonth(),
      start.getDate() + offset,
    );
    const key = dayKey(date);
    const dayTasks = byDay.get(key) ?? [];
    const active = dayTasks.filter((task) => !task.completedAt);
    let urgency: DayUrgency = "none";
    if (active.some((task) => Date.parse(task.deadline) <= now)) {
      urgency = "overdue";
    } else if (active.length > 0) {
      urgency = "active";
    } else if (dayTasks.length > 0) {
      urgency = "done";
    }

    return {
      key,
      weekday:
        offset === 0
          ? "Today"
          : date.toLocaleDateString(undefined, { weekday: "short" }),
      dateLabel: date.toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
      }),
      fullLabel: date.toLocaleDateString(undefined, {
        weekday: "long",
        month: "long",
        day: "numeric",
      }),
      isToday: offset === 0,
      count: dayTasks.length,
      urgency,
    };
  });
}

/** Active tasks due before today, which the 7-day strip cannot show. */
export function countEarlierOverdue(tasks: Task[], now: number): number {
  const start = startOfDay(now).getTime();
  return tasks.filter(
    (task) => !task.completedAt && Date.parse(task.deadline) < start,
  ).length;
}
