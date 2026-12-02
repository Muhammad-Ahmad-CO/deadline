import type { GhostStage, Priority, Task } from "@/types/task";

export const HOUR_MS = 60 * 60 * 1000;

export const STAGE_LABELS: Record<GhostStage, string> = {
  dormant: "Dormant",
  whispering: "Whispering",
  appearing: "Appearing",
  haunting: "Haunting",
  overdue: "Overdue",
  exorcised: "Exorcised",
};

export function getGhostStage(task: Task, now: number): GhostStage {
  if (task.completedAt) {
    return "exorcised";
  }

  const remaining = Date.parse(task.deadline) - now;

  if (remaining > 48 * HOUR_MS) {
    return "dormant";
  }
  if (remaining > 24 * HOUR_MS) {
    return "whispering";
  }
  if (remaining > 6 * HOUR_MS) {
    return "appearing";
  }
  if (remaining > 0) {
    return "haunting";
  }
  return "overdue";
}

export interface Countdown {
  isOverdue: boolean;
  totalMilliseconds: number;
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  clockLabel: string;
  accessibleLabel: string;
}

function durationParts(milliseconds: number) {
  const totalSeconds = Math.floor(Math.max(0, milliseconds) / 1000);
  const days = Math.floor(totalSeconds / 86_400);
  const hours = Math.floor((totalSeconds % 86_400) / 3_600);
  const minutes = Math.floor((totalSeconds % 3_600) / 60);
  const seconds = totalSeconds % 60;

  return { days, hours, minutes, seconds };
}

export function getCountdown(deadline: string, now: number): Countdown {
  const difference = Date.parse(deadline) - now;
  const isOverdue = difference <= 0;
  const totalMilliseconds = Math.abs(difference);
  const parts = durationParts(totalMilliseconds);
  const dayPart = parts.days > 0 ? `${parts.days}d ` : "";
  const clockLabel = `${dayPart}${String(parts.hours).padStart(2, "0")}h ${String(parts.minutes).padStart(2, "0")}m ${String(parts.seconds).padStart(2, "0")}s`;
  const spokenDuration = [
    parts.days > 0
      ? `${parts.days} ${parts.days === 1 ? "day" : "days"}`
      : null,
    `${parts.hours} ${parts.hours === 1 ? "hour" : "hours"}`,
    `${parts.minutes} ${parts.minutes === 1 ? "minute" : "minutes"}`,
    `${parts.seconds} ${parts.seconds === 1 ? "second" : "seconds"}`,
  ]
    .filter(Boolean)
    .join(", ");

  return {
    isOverdue,
    totalMilliseconds,
    ...parts,
    clockLabel,
    accessibleLabel: isOverdue
      ? `Overdue by ${spokenDuration}`
      : `${spokenDuration} remaining`,
  };
}

export function formatDeadline(deadline: string): string {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date(deadline));
}

const PRIORITY_XP: Record<Priority, number> = {
  Low: 20,
  Medium: 30,
  High: 40,
};

const STAGE_XP: Record<Exclude<GhostStage, "exorcised">, number> = {
  dormant: 25,
  whispering: 20,
  appearing: 15,
  haunting: 10,
  overdue: 5,
};

export function getXpAward(
  priority: Priority,
  stage: Exclude<GhostStage, "exorcised">,
): number {
  return PRIORITY_XP[priority] + STAGE_XP[stage];
}

export function getNearestActiveTask(tasks: Task[]): Task | null {
  const active = tasks.filter((task) => !task.completedAt);
  if (active.length === 0) {
    return null;
  }

  return active.reduce((nearest, task) =>
    Date.parse(task.deadline) < Date.parse(nearest.deadline) ? task : nearest,
  );
}
