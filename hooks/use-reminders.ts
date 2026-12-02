"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import {
  computeDueReminders,
  resetTaskReminders,
  sameRecord,
  type SentRecord,
} from "@/lib/reminders";
import {
  loadReminderAsked,
  loadSentReminders,
  saveReminderAsked,
  saveSentReminders,
} from "@/lib/storage";
import type { Task } from "@/types/task";

export type ReminderStatus =
  | "loading"
  | "unsupported"
  | "off"
  | "enabled"
  | "blocked"
  | "dismissed";

function readPermission(): NotificationPermission | null {
  return typeof window !== "undefined" && "Notification" in window
    ? Notification.permission
    : null;
}

export function useReminders(tasks: Task[], now: number | null, ready: boolean) {
  const [permission, setPermission] = useState<NotificationPermission | null>(
    null,
  );
  const [asked, setAsked] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const sentRef = useRef<SentRecord>({});

  useEffect(() => {
    sentRef.current = loadSentReminders();
    setPermission(readPermission());
    setAsked(loadReminderAsked());
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded || !ready || now === null) {
      return;
    }

    // The user may change the browser setting while the page is open.
    const current = readPermission();
    setPermission((previous) => (previous === current ? previous : current));
    if (current !== "granted") {
      return;
    }

    const { due, next } = computeDueReminders(tasks, now, sentRef.current);
    if (!sameRecord(next, sentRef.current)) {
      sentRef.current = next;
      saveSentReminders(next);
    }

    for (const reminder of due) {
      try {
        new Notification(reminder.title, {
          body: reminder.body,
          tag: reminder.tag,
        });
      } catch {
        // Some browsers refuse page notifications. Skip quietly.
      }
    }
  }, [loaded, ready, now, tasks]);

  const enable = useCallback(async () => {
    if (readPermission() !== "default" || loadReminderAsked()) {
      return;
    }
    saveReminderAsked();
    setAsked(true);
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
    } catch {
      setPermission(readPermission());
    }
  }, []);

  /** Clears a task's sent reminders, for use when its deadline is edited. */
  const resetTask = useCallback((taskId: string) => {
    sentRef.current = resetTaskReminders(sentRef.current, taskId);
    saveSentReminders(sentRef.current);
  }, []);

  const status: ReminderStatus = !loaded
    ? "loading"
    : permission === null
      ? "unsupported"
      : permission === "granted"
        ? "enabled"
        : permission === "denied"
          ? "blocked"
          : asked
            ? "dismissed"
            : "off";

  return { status, enable, resetTask };
}
