import type { Task } from "@/types/task";

import { matchesDay } from "@/lib/week";

export const FILTERS = ["all", "today", "overdue", "exorcised"] as const;
export type TaskFilter = (typeof FILTERS)[number];

export const FILTER_LABELS: Record<TaskFilter, string> = {
  all: "All",
  today: "Today",
  overdue: "Overdue",
  exorcised: "Exorcised",
};

function isDueToday(task: Task, now: number): boolean {
  const deadline = new Date(task.deadline);
  const current = new Date(now);
  return (
    deadline.getFullYear() === current.getFullYear() &&
    deadline.getMonth() === current.getMonth() &&
    deadline.getDate() === current.getDate()
  );
}

export function matchesFilter(
  task: Task,
  filter: TaskFilter,
  now: number,
): boolean {
  switch (filter) {
    case "all":
      return true;
    case "today":
      return isDueToday(task, now);
    case "overdue":
      return !task.completedAt && Date.parse(task.deadline) <= now;
    case "exorcised":
      return Boolean(task.completedAt);
  }
}

export function matchesSearch(task: Task, query: string): boolean {
  const needle = query.trim().toLowerCase();
  return needle === "" || task.title.toLowerCase().includes(needle);
}

/** Active tasks by ascending deadline, then completed, newest completion first. */
export function sortByUrgency(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (Boolean(a.completedAt) !== Boolean(b.completedAt)) {
      return a.completedAt ? 1 : -1;
    }
    if (a.completedAt && b.completedAt) {
      return Date.parse(b.completedAt) - Date.parse(a.completedAt);
    }
    return Date.parse(a.deadline) - Date.parse(b.deadline);
  });
}

export function getFilterCounts(
  tasks: Task[],
  query: string,
  now: number,
  day: string | null = null,
): Record<TaskFilter, number> {
  const searched = tasks.filter(
    (task) => matchesSearch(task, query) && matchesDay(task, day),
  );
  return {
    all: searched.length,
    today: searched.filter((t) => matchesFilter(t, "today", now)).length,
    overdue: searched.filter((t) => matchesFilter(t, "overdue", now)).length,
    exorcised: searched.filter((t) => matchesFilter(t, "exorcised", now))
      .length,
  };
}

export function getVisibleTasks(
  tasks: Task[],
  filter: TaskFilter,
  query: string,
  now: number,
  day: string | null = null,
): Task[] {
  // The selected day is an extra AND constraint on top of chip and search.
  return sortByUrgency(
    tasks.filter(
      (task) =>
        matchesFilter(task, filter, now) &&
        matchesSearch(task, query) &&
        matchesDay(task, day),
    ),
  );
}
