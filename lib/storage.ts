import { PRIORITIES, SUBJECTS, type Task } from "@/types/task";

export const TASKS_STORAGE_KEY = "deadline.tasks.v1";
export const SOUND_STORAGE_KEY = "deadline.sound.v1";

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
