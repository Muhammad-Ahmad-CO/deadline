"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type Dispatch,
  type SetStateAction,
} from "react";

import {
  createSampleTasks,
  pruneSamples,
  removeSample,
  shouldSeed,
  type SamplesRecord,
} from "@/lib/samples";
import {
  loadSamples,
  loadTasks,
  readRawSeedKeys,
  saveSamples,
  saveTasks,
} from "@/lib/storage";
import type { Task } from "@/types/task";

interface PersistedTasksState {
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  isReady: boolean;
  storageError: string | null;
  /** Ids of tasks that are still unedited sample data. */
  sampleIds: ReadonlySet<string>;
  /** Removes one sample task. */
  removeSampleTask: (id: string) => void;
  /** Removes every remaining sample task. */
  clearSamples: () => void;
  /** The user's explicit request to bring the samples back. */
  restoreSamples: () => void;
  /** Keeps the task but stops treating it as a sample (used when the user edits it). */
  releaseSample: (id: string) => void;
}

const NO_SAMPLES: SamplesRecord = { seeded: false, ids: [] };

export function usePersistedTasks(): PersistedTasksState {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [samples, setSamples] = useState<SamplesRecord>(NO_SAMPLES);
  const [isReady, setIsReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    // Seeding happens here, in the load path, so the first client render
    // after hydration already has the sample tasks and never shows an empty state.
    let seeds: Task[] | null = null;
    try {
      const { tasksRaw, samplesRaw } = readRawSeedKeys();
      if (shouldSeed(tasksRaw, samplesRaw)) {
        seeds = createSampleTasks(Date.now());
        const record: SamplesRecord = {
          seeded: true,
          ids: seeds.map((task) => task.id),
        };
        // Written now (not in the save effect) so a repeated effect run in
        // development finds the seeded state instead of seeding twice.
        saveTasks(seeds);
        saveSamples(record);
        setSamples(record);
      }
    } catch {
      // Storage is unavailable: show no seeds and do not crash.
      seeds = null;
    }

    if (seeds) {
      setTasks(seeds);
    } else {
      const loaded = loadTasks();
      setTasks(loaded);
      setSamples(pruneSamples(loadSamples(), loaded));
    }
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (!isReady) {
      return;
    }

    try {
      saveTasks(tasks);
      setStorageError(null);
    } catch {
      setStorageError(
        "This browser could not save your tasks. Keep this tab open and check your storage settings.",
      );
    }
  }, [isReady, tasks]);

  // Keep the samples record in step with the task list: deleting, clearing or
  // replacing tasks drops their ids from deadline.samples.v1.
  useEffect(() => {
    if (!isReady) {
      return;
    }
    const pruned = pruneSamples(samples, tasks);
    if (pruned !== samples) {
      setSamples(pruned);
    }
  }, [isReady, tasks, samples]);

  useEffect(() => {
    if (isReady && samples.seeded) {
      saveSamples(samples);
    }
  }, [isReady, samples]);

  const sampleIds = useMemo(() => new Set(samples.ids), [samples]);

  const removeSampleTask = useCallback((id: string) => {
    setTasks((current) => current.filter((task) => task.id !== id));
    setSamples((current) => removeSample(current, id));
  }, []);

  const clearSamples = useCallback(() => {
    setTasks((current) =>
      current.filter((task) => !samples.ids.includes(task.id)),
    );
    setSamples((current) => ({ ...current, ids: [] }));
  }, [samples.ids]);

  const restoreSamples = useCallback(() => {
    const existing = new Set(tasks.map((task) => task.id));
    const added = createSampleTasks(Date.now()).filter(
      (task) => !existing.has(task.id),
    );
    setTasks((current) => [...added, ...current]);
    setSamples((current) => ({
      seeded: true,
      ids: [...new Set([...current.ids, ...added.map((task) => task.id)])],
    }));
  }, [tasks]);

  const releaseSample = useCallback((id: string) => {
    setSamples((current) => removeSample(current, id));
  }, []);

  return {
    tasks,
    setTasks,
    isReady,
    storageError,
    sampleIds,
    removeSampleTask,
    clearSamples,
    restoreSamples,
    releaseSample,
  };
}
