import { getXpAward } from "@/lib/deadlines";
import type { Task } from "@/types/task";

/** Sample ids start with this prefix so they cannot collide with lib/ids.ts ids. */
export const SAMPLE_ID_PREFIX = "sample-";

/** Stored under deadline.samples.v1. Lives outside the Task shape on purpose. */
export interface SamplesRecord {
  seeded: boolean;
  ids: string[];
}

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const iso = (time: number) => new Date(time).toISOString();

export function isSampleId(id: string): boolean {
  return id.startsWith(SAMPLE_ID_PREFIX);
}

/**
 * Three ordinary tasks, timed relative to `now`.
 * Real stages at seed time: Haunting (due in 2h), Overdue (1h late) and
 * Exorcised (finished 3h ago, 17h before its deadline, so it earned the
 * Appearing-stage award).
 */
export function createSampleTasks(now: number): Task[] {
  return [
    {
      id: "sample-haunting",
      title: "Chemistry lab report: titration results",
      subject: "Project",
      deadline: iso(now + 2 * HOUR),
      priority: "High",
      note: "Sample task. Remove it whenever you like.",
      createdAt: iso(now - DAY),
      completedAt: null,
      xpAwarded: 0,
    },
    {
      id: "sample-overdue",
      title: "Linear algebra problem set 6",
      subject: "Assignment",
      deadline: iso(now - HOUR),
      priority: "Medium",
      note: "Sample task. Exorcise it to see the ghost leave.",
      createdAt: iso(now - 2 * DAY),
      completedAt: null,
      xpAwarded: 0,
    },
    {
      id: "sample-exorcised",
      title: "Reading response: chapter 4",
      subject: "Personal",
      deadline: iso(now + 20 * HOUR),
      priority: "Low",
      note: "Sample task. Finished early, so it rests in the Graveyard.",
      createdAt: iso(now - 2 * DAY),
      completedAt: iso(now - 3 * HOUR),
      xpAwarded: getXpAward("Low", "appearing"),
    },
  ];
}

/** Seed only when neither key has ever been written. */
export function shouldSeed(
  storedTasksRaw: string | null,
  samplesRaw: string | null,
): boolean {
  return storedTasksRaw === null && samplesRaw === null;
}

/** Parses the stored record. Anything malformed becomes an empty record. */
export function parseSamplesRecord(raw: string | null): SamplesRecord {
  const empty: SamplesRecord = { seeded: false, ids: [] };
  if (!raw) {
    return empty;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return empty;
    }
    const { seeded, ids } = parsed as Record<string, unknown>;
    return {
      seeded: seeded === true,
      ids: Array.isArray(ids)
        ? ids.filter(
            (id): id is string => typeof id === "string" && isSampleId(id),
          )
        : [],
    };
  } catch {
    return empty;
  }
}

export function removeSample(record: SamplesRecord, id: string): SamplesRecord {
  return { ...record, ids: record.ids.filter((candidate) => candidate !== id) };
}

/** Drops ids whose task no longer exists (deleted, cleared or replaced by an import). */
export function pruneSamples(
  record: SamplesRecord,
  tasks: Task[],
): SamplesRecord {
  const present = new Set(tasks.map((task) => task.id));
  const ids = record.ids.filter((id) => present.has(id));
  return ids.length === record.ids.length ? record : { ...record, ids };
}

export function isSample(record: SamplesRecord, id: string): boolean {
  return record.ids.includes(id);
}
