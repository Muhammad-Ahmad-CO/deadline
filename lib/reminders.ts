import type { Task } from "@/types/task";

export const HOUR_MS = 60 * 60 * 1000;

export const MILESTONES = ["24h", "6h", "1h", "overdue"] as const;
export type Milestone = (typeof MILESTONES)[number];

/** Milestones already handled, per task id. */
export type SentRecord = Record<string, Milestone[]>;

export interface DueReminder {
  taskId: string;
  milestone: Milestone;
  title: string;
  body: string;
  tag: string;
}

/** Most reminders fired in one tick. Remaining tasks are handled on later ticks. */
export const MAX_REMINDERS_PER_TICK = 3;

const OFFSETS: Record<Milestone, number> = {
  "24h": 24 * HOUR_MS,
  "6h": 6 * HOUR_MS,
  "1h": HOUR_MS,
  overdue: 0,
};

export function isMilestone(value: unknown): value is Milestone {
  return MILESTONES.includes(value as Milestone);
}

export function formatTimeLeft(deadline: number, now: number): string {
  const diff = deadline - now;
  const abs = Math.abs(diff);
  const hours = Math.floor(abs / HOUR_MS);
  const minutes = Math.floor((abs % HOUR_MS) / 60_000);
  const parts =
    hours > 0
      ? `${hours} ${hours === 1 ? "hour" : "hours"}${minutes > 0 ? ` ${minutes} min` : ""}`
      : `${Math.max(minutes, 1)} min`;
  return diff >= 0 ? `${parts} left` : `${parts} overdue`;
}

function describe(task: Task, milestone: Milestone, now: number) {
  const deadline = Date.parse(task.deadline);
  const timeLeft = formatTimeLeft(deadline, now);
  const title =
    milestone === "overdue"
      ? `Overdue: ${task.title}`
      : `${task.title} is due in ${milestone === "1h" ? "1 hour" : milestone === "6h" ? "6 hours" : "24 hours"}`;
  return {
    title,
    body: `${task.subject} task. ${timeLeft}. Open DeadLine to exorcise it.`,
  };
}

/**
 * Works out which reminders to show now.
 *
 * For each active task, the most urgent crossed milestone fires and every
 * earlier crossed milestone is marked sent without firing. Milestones that were
 * already past when the task was created are marked sent without firing, and a
 * task created overdue never gets an overdue notice. Records for tasks that are
 * deleted or completed are dropped.
 */
export function computeDueReminders(
  tasks: Task[],
  now: number,
  sent: SentRecord,
): { due: DueReminder[]; next: SentRecord } {
  const next: SentRecord = {};
  const due: DueReminder[] = [];

  for (const task of tasks) {
    if (task.completedAt) {
      continue;
    }

    const deadline = Date.parse(task.deadline);
    const createdAt = Date.parse(task.createdAt);
    if (!Number.isFinite(deadline)) {
      continue;
    }

    const done = new Set<Milestone>(sent[task.id] ?? []);
    let fire: Milestone | null = null;
    let capped = false;

    for (const milestone of MILESTONES) {
      if (done.has(milestone)) {
        continue;
      }
      const threshold = deadline - OFFSETS[milestone];
      if (threshold > now) {
        continue;
      }
      // Crossed. Fire only if it was crossed after the task existed.
      const crossedWhileOpen = Number.isFinite(createdAt)
        ? threshold >= createdAt && (milestone !== "overdue" || createdAt < deadline)
        : true;
      done.add(milestone);
      if (crossedWhileOpen) {
        fire = milestone;
      }
    }

    if (fire) {
      if (due.length >= MAX_REMINDERS_PER_TICK) {
        capped = true;
      } else {
        due.push({
          taskId: task.id,
          milestone: fire,
          tag: `${task.id}:${fire}`,
          ...describe(task, fire, now),
        });
      }
    }

    // A capped task keeps its old record so it fires on the next tick.
    const record = capped ? (sent[task.id] ?? []) : MILESTONES.filter((m) => done.has(m));
    if (record.length > 0) {
      next[task.id] = [...record];
    }
  }

  return { due, next };
}

/** Forget a task's sent reminders, for example after its deadline is edited. */
export function resetTaskReminders(sent: SentRecord, taskId: string): SentRecord {
  const { [taskId]: _removed, ...rest } = sent;
  void _removed;
  return rest;
}

export function sameRecord(a: SentRecord, b: SentRecord): boolean {
  const keysA = Object.keys(a);
  if (keysA.length !== Object.keys(b).length) {
    return false;
  }
  return keysA.every(
    (key) => b[key] !== undefined && a[key].join() === b[key].join(),
  );
}
