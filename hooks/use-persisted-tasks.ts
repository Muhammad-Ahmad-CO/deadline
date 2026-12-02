"use client";

import { useEffect, useState, type Dispatch, type SetStateAction } from "react";

import { loadTasks, saveTasks } from "@/lib/storage";
import type { Task } from "@/types/task";

interface PersistedTasksState {
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  isReady: boolean;
  storageError: string | null;
}

export function usePersistedTasks(): PersistedTasksState {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isReady, setIsReady] = useState(false);
  const [storageError, setStorageError] = useState<string | null>(null);

  useEffect(() => {
    setTasks(loadTasks());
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

  return { tasks, setTasks, isReady, storageError };
}
