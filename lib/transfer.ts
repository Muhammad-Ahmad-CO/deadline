import { isTask } from "@/lib/storage";
import type { Task } from "@/types/task";

export const EXPORT_APP = "deadline";
export const EXPORT_VERSION = 1;
export const MAX_IMPORT_BYTES = 2 * 1024 * 1024;

export interface ExportEnvelope {
  app: typeof EXPORT_APP;
  version: typeof EXPORT_VERSION;
  exportedAt: string;
  tasks: Task[];
}

export type ParseResult =
  { ok: true; tasks: Task[] } | { ok: false; error: string };

export interface MergeSummary {
  added: number;
  updated: number;
  skipped: number;
}

export function buildExport(tasks: Task[], now: Date): ExportEnvelope {
  return {
    app: EXPORT_APP,
    version: EXPORT_VERSION,
    exportedAt: now.toISOString(),
    tasks,
  };
}

export function getExportFilename(now: Date): string {
  const pad = (value: number) => String(value).padStart(2, "0");
  return `deadline-tasks-${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}.json`;
}

export function parseImport(text: string, byteSize: number): ParseResult {
  if (byteSize > MAX_IMPORT_BYTES) {
    return {
      ok: false,
      error: `This file is larger than ${MAX_IMPORT_BYTES / (1024 * 1024)} MB, so it was not imported.`,
    };
  }

  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return { ok: false, error: "This file is not valid JSON, so nothing was imported." };
  }

  let list: unknown;
  if (Array.isArray(data)) {
    list = data;
  } else if (data && typeof data === "object") {
    const envelope = data as Record<string, unknown>;
    if (envelope.app !== EXPORT_APP) {
      return {
        ok: false,
        error: "This file is not a DeadLine export, so nothing was imported.",
      };
    }
    if (envelope.version !== EXPORT_VERSION) {
      return {
        ok: false,
        error: `This export uses version ${String(envelope.version)}, which this app cannot read. Nothing was imported.`,
      };
    }
    list = envelope.tasks;
  }

  if (!Array.isArray(list)) {
    return {
      ok: false,
      error: "This file has no task list. Expected a DeadLine export or an array of tasks.",
    };
  }

  const badIndex = list.findIndex((item) => !isTask(item));
  if (badIndex !== -1) {
    return {
      ok: false,
      error: `Task ${badIndex + 1} in this file is missing fields or has invalid values. Nothing was imported.`,
    };
  }

  return { ok: true, tasks: list as Task[] };
}

function sameTask(a: Task, b: Task): boolean {
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * Merge by id. On conflict the imported task wins, but only if it differs;
 * identical tasks and repeated ids inside the file count as skipped, which
 * makes re-importing the same file a no-op.
 */
export function mergeTasks(
  current: Task[],
  incoming: Task[],
): { tasks: Task[]; summary: MergeSummary } {
  const byId = new Map(current.map((task) => [task.id, task]));
  const seen = new Set<string>();
  const added: Task[] = [];
  const summary: MergeSummary = { added: 0, updated: 0, skipped: 0 };

  for (const task of incoming) {
    if (seen.has(task.id)) {
      summary.skipped += 1;
      continue;
    }
    seen.add(task.id);

    const existing = byId.get(task.id);
    if (!existing) {
      added.push(task);
      summary.added += 1;
    } else if (sameTask(existing, task)) {
      summary.skipped += 1;
    } else {
      byId.set(task.id, task);
      summary.updated += 1;
    }
  }

  return {
    tasks: [...added.reverse(), ...current.map((task) => byId.get(task.id) ?? task)],
    summary,
  };
}

/** Replace keeps the file's first occurrence of each id. */
export function dedupeTasks(incoming: Task[]): { tasks: Task[]; skipped: number } {
  const seen = new Set<string>();
  const tasks = incoming.filter((task) => {
    if (seen.has(task.id)) {
      return false;
    }
    seen.add(task.id);
    return true;
  });
  return { tasks, skipped: incoming.length - tasks.length };
}
