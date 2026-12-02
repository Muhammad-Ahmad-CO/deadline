import { getCountdown, getGhostStage, STAGE_LABELS } from "@/lib/deadlines";
import { getDashboardStats, type DashboardStats } from "@/lib/stats";
import type { GhostStage, Subject, Task } from "@/types/task";

export interface NearestCard {
  id: string;
  title: string;
  subject: Subject;
  stage: GhostStage;
  stageLabel: string;
  isOverdue: boolean;
  /** "Due in" or "Overdue by". */
  caption: string;
  /** Live clock text, for example "1d 02h 03m 04s". */
  clock: string;
  accessibleLabel: string;
}

export interface DashboardView {
  /** No tasks at all: show the designed empty card, not zeros. */
  isEmpty: boolean;
  stats: DashboardStats;
  /** 0 to 1 fraction for the ring; 0 when there is no data. */
  ringFraction: number;
  /** Text inside the ring when there is no data, otherwise null. */
  ringEmptyLabel: string | null;
  nearest: NearestCard | null;
  streakCaption: string;
  totalXp: number;
}

/**
 * The card shows the soonest upcoming deadline. Only when every active task is
 * already overdue does it fall back to the one most overdue, so a first-run
 * sample overdue task does not hide the task that is about to haunt you.
 */
export function pickNearestTask(tasks: Task[], now: number): Task | null {
  const active = tasks.filter((task) => !task.completedAt);
  if (active.length === 0) {
    return null;
  }
  const byDeadline = (a: Task, b: Task) =>
    Date.parse(a.deadline) - Date.parse(b.deadline);
  const upcoming = active
    .filter((task) => Date.parse(task.deadline) > now)
    .sort(byDeadline);
  if (upcoming.length > 0) {
    return upcoming[0];
  }
  return active.sort(byDeadline)[0];
}

export function getNearestCard(tasks: Task[], now: number): NearestCard | null {
  const task = pickNearestTask(tasks, now);
  if (!task) {
    return null;
  }
  const countdown = getCountdown(task.deadline, now);
  const stage = getGhostStage(task, now);
  return {
    id: task.id,
    title: task.title,
    subject: task.subject,
    stage,
    stageLabel: STAGE_LABELS[stage],
    isOverdue: countdown.isOverdue,
    caption: countdown.isOverdue ? "Overdue by" : "Due in",
    clock: countdown.clockLabel,
    accessibleLabel: countdown.accessibleLabel,
  };
}

/** Fraction of the ring to draw (used as pathLength). */
export function getRingFraction(rate: number | null): number {
  if (rate === null) {
    return 0;
  }
  return Math.min(100, Math.max(0, rate)) / 100;
}

/** Equivalent stroke-dashoffset for a circle of the given circumference. */
export function getRingDashOffset(
  rate: number | null,
  circumference: number,
): number {
  return circumference * (1 - getRingFraction(rate));
}

function getStreakCaption(stats: DashboardStats): string {
  if (stats.currentStreak > 0) {
    return stats.currentStreak === 1
      ? "On-time finish in a row"
      : "On-time finishes in a row";
  }
  if (stats.exorcised === 0) {
    return "Complete a task to light the flame";
  }
  return "Finish the next one on time";
}

export function getDashboardView(tasks: Task[], now: number): DashboardView {
  const stats = getDashboardStats(tasks, now);
  return {
    isEmpty: tasks.length === 0,
    stats,
    ringFraction: getRingFraction(stats.onTimeRate),
    ringEmptyLabel: stats.onTimeRate === null ? "No data yet" : null,
    nearest: getNearestCard(tasks, now),
    streakCaption: getStreakCaption(stats),
    totalXp: tasks.reduce((total, task) => total + task.xpAwarded, 0),
  };
}
