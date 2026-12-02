import {
  parseHauntSettings,
  serializeHauntSettings,
  type HauntSettings,
} from "@/lib/haunt";
import { isMilestone, type SentRecord } from "@/lib/reminders";
import { parseSamplesRecord, type SamplesRecord } from "@/lib/samples";
import { PRIORITIES, SUBJECTS, type Task } from "@/types/task";

export const TASKS_STORAGE_KEY = "deadline.tasks.v1";
export const SOUND_STORAGE_KEY = "deadline.sound.v1";
export const HAUNT_STORAGE_KEY = "deadline.haunt.v1";
export const REMINDERS_STORAGE_KEY = "deadline.reminders.v1";
export const SAMPLES_STORAGE_KEY = "deadline.samples.v1";
export const REMINDER_ASKED_STORAGE_KEY = "deadline.reminders-asked.v1";

function isValidDate(value: unknown): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value));
}

export function isTask(value: unknown): value is Task {
  if (!value || typeof value !== "object") {
    return false;
  }

  const task = value as Record<string, unknown>;

  return (
    typeof task.id === "string" &&
    typeof task.title === "string" &&
    SUBJECTS.includes(task.subject as (typeof SUBJECTS)[number]) &&
    isValidDate(task.deadline) &&
    PRIORITIES.includes(task.priority as (typeof PRIORITIES)[number]) &&
    typeof task.note === "string" &&
    isValidDate(task.createdAt) &&
    (task.completedAt === null || isValidDate(task.completedAt)) &&
    typeof task.xpAwarded === "number" &&
    Number.isFinite(task.xpAwarded) &&
    task.xpAwarded >= 0
  );
}

export function loadTasks(): Task[] {
  try {
    const stored = window.localStorage.getItem(TASKS_STORAGE_KEY);
    if (!stored) {
      return [];
    }

    const parsed: unknown = JSON.parse(stored);
    return Array.isArray(parsed) ? parsed.filter(isTask) : [];
  } catch {
    return [];
  }
}

export function saveTasks(tasks: Task[]): void {
  window.localStorage.setItem(TASKS_STORAGE_KEY, JSON.stringify(tasks));
}

export function loadSoundPreference(): boolean {
  return window.localStorage.getItem(SOUND_STORAGE_KEY) === "on";
}

export function saveSoundPreference(enabled: boolean): void {
  window.localStorage.setItem(SOUND_STORAGE_KEY, enabled ? "on" : "off");
}

export function loadSentReminders(): SentRecord {
  try {
    const stored = window.localStorage.getItem(REMINDERS_STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : {};
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    const record: SentRecord = {};
    for (const [id, value] of Object.entries(parsed)) {
      if (Array.isArray(value)) {
        record[id] = value.filter(isMilestone);
      }
    }
    return record;
  } catch {
    return {};
  }
}

export function saveSentReminders(record: SentRecord): void {
  try {
    window.localStorage.setItem(REMINDERS_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Storage is unavailable. Reminders still work for this session.
  }
}

export function loadReminderAsked(): boolean {
  try {
    return window.localStorage.getItem(REMINDER_ASKED_STORAGE_KEY) === "yes";
  } catch {
    return false;
  }
}

export function saveReminderAsked(): void {
  try {
    window.localStorage.setItem(REMINDER_ASKED_STORAGE_KEY, "yes");
  } catch {
    // Without storage the prompt can only be requested again by a click.
  }
}

export function loadHauntSettings(): HauntSettings {
  try {
    return parseHauntSettings(window.localStorage.getItem(HAUNT_STORAGE_KEY));
  } catch {
    return parseHauntSettings(null);
  }
}

export function saveHauntSettings(settings: HauntSettings): void {
  try {
    window.localStorage.setItem(
      HAUNT_STORAGE_KEY,
      serializeHauntSettings(settings),
    );
  } catch {
    // Storage is unavailable. Settings still apply for this session.
  }
}

/** Raw stored values, or null when a key was never written. Throws if storage is unavailable. */
export function readRawSeedKeys(): {
  tasksRaw: string | null;
  samplesRaw: string | null;
} {
  return {
    tasksRaw: window.localStorage.getItem(TASKS_STORAGE_KEY),
    samplesRaw: window.localStorage.getItem(SAMPLES_STORAGE_KEY),
  };
}

export function loadSamples(): SamplesRecord {
  try {
    return parseSamplesRecord(window.localStorage.getItem(SAMPLES_STORAGE_KEY));
  } catch {
    return { seeded: false, ids: [] };
  }
}

export function saveSamples(record: SamplesRecord): void {
  try {
    window.localStorage.setItem(SAMPLES_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Storage is unavailable. Samples still work for this session.
  }
}
