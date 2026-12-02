import type { Priority, Subject, Task, TaskDraft } from "@/types/task";

/** Raw values held by the add and edit forms. `deadline` is a datetime-local string. */
export interface TaskFormValues {
  title: string;
  subject: Subject;
  deadline: string;
  priority: Priority;
  note: string;
}

export interface TaskFormErrors {
  title?: string;
  deadline?: string;
}

export type TaskValidation =
  | { status: "invalid"; errors: TaskFormErrors }
  | { status: "confirm-past" }
  | { status: "ok"; draft: TaskDraft };

export const TITLE_ERROR =
  "Give this task a title so you can identify it later.";
export const DEADLINE_ERROR = "Choose a valid deadline date and time.";

function pad(value: number): string {
  return String(value).padStart(2, "0");
}

/** Converts an ISO timestamp to a local `YYYY-MM-DDTHH:mm` input value. */
export function toLocalInputValue(iso: string): string {
  const date = new Date(iso);
  if (!Number.isFinite(date.getTime())) {
    return "";
  }
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

/** Converts a local input value back to ISO, or null when it is not a valid date. */
export function fromLocalInputValue(value: string): string | null {
  if (!value) {
    return null;
  }
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? date.toISOString() : null;
}

export function valuesFromTask(task: Task): TaskFormValues {
  return {
    title: task.title,
    subject: task.subject,
    deadline: toLocalInputValue(task.deadline),
    priority: task.priority,
    note: task.note,
  };
}

/**
 * Shared validation for the add and edit forms.
 * When `deadlineLocked` is true the deadline is not read or validated; the
 * returned draft carries `lockedDeadline` instead.
 */
export function validateTaskForm(
  values: TaskFormValues,
  options: {
    now: number;
    pastConfirmed: boolean;
    deadlineLocked?: boolean;
    lockedDeadline?: string;
    /** Edit only: an untouched deadline field keeps the stored timestamp exactly. */
    originalDeadline?: string;
  },
): TaskValidation {
  const errors: TaskFormErrors = {};
  const title = values.title.trim();
  if (!title) {
    errors.title = TITLE_ERROR;
  }

  let deadlineIso: string | null = null;
  let deadlineUnchanged = false;
  if (options.deadlineLocked) {
    deadlineIso = options.lockedDeadline ?? null;
  } else if (
    options.originalDeadline &&
    values.deadline === toLocalInputValue(options.originalDeadline)
  ) {
    deadlineIso = options.originalDeadline;
    deadlineUnchanged = true;
  } else {
    deadlineIso = fromLocalInputValue(values.deadline);
    if (!deadlineIso) {
      errors.deadline = DEADLINE_ERROR;
    }
  }

  if (errors.title || errors.deadline || !deadlineIso) {
    return { status: "invalid", errors };
  }

  if (
    !options.deadlineLocked &&
    !deadlineUnchanged &&
    Date.parse(deadlineIso) <= options.now &&
    !options.pastConfirmed
  ) {
    return { status: "confirm-past" };
  }

  return {
    status: "ok",
    draft: {
      title,
      subject: values.subject,
      deadline: deadlineIso,
      priority: values.priority,
      note: values.note.trim(),
    },
  };
}

/**
 * Applies an edit in place. id, createdAt, completedAt and xpAwarded never
 * change. A completed task keeps its original deadline so on-time history and
 * stats cannot be rewritten.
 */
export function applyTaskEdit(task: Task, draft: TaskDraft): Task {
  return {
    ...task,
    title: draft.title,
    subject: draft.subject,
    priority: draft.priority,
    note: draft.note,
    deadline: task.completedAt ? task.deadline : draft.deadline,
  };
}
