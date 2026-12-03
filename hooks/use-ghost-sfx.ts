"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { getGhostStage } from "@/lib/deadlines";
import type { HauntIntensity } from "@/lib/haunt";
import { isGhostAudioLoaded, loadGhostAudio } from "@/lib/sound";
import { planSfx, type StageMap } from "@/lib/sfx-triggers";
import type { Task } from "@/types/task";

interface GhostSfxOptions {
  tasks: Task[];
  now: number | null;
  ready: boolean;
  enabled: boolean;
  setEnabled: (value: boolean) => void;
  intensity: HauntIntensity;
  reduced: boolean;
}

/**
 * Wires the ghost sound engine to app state: transition sounds, the overdue
 * drone, button clicks, gesture unlock and the header/settings actions.
 * The engine chunk loads only once Sound is on (or a sound is requested).
 */
export function useGhostSfx({
  tasks,
  now,
  ready,
  enabled,
  setEnabled,
  intensity,
  reduced,
}: GhostSfxOptions) {
  const previous = useRef<StageMap | null>(null);
  const [overdue, setOverdue] = useState(false);

  const config = {
    enabled,
    calm: intensity === "calm",
    hauntOff: intensity === "off",
    reduced,
    overdue,
  };
  const configRef = useRef(config);
  configRef.current = config;

  // Push state into the engine (only once it exists or sound is wanted).
  useEffect(() => {
    if (!enabled && !isGhostAudioLoaded()) {
      return;
    }
    let cancelled = false;
    void loadGhostAudio().then((audio) => {
      if (!cancelled) {
        audio.configure(configRef.current);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [enabled, intensity, reduced, overdue]);

  // Detect real stage transitions between ticks.
  useEffect(() => {
    if (!ready || now === null) {
      return;
    }
    const current: StageMap = {};
    for (const task of tasks) {
      if (!task.completedAt) {
        current[task.id] = getGhostStage(task, now);
      }
    }
    const plan = planSfx(previous.current, current);
    previous.current = current;
    setOverdue(plan.drone);
    // A hidden tab only refreshes its baseline, so returning never replays.
    if (plan.event && enabled && document.visibilityState === "visible") {
      const event = plan.event;
      void loadGhostAudio().then((audio) => audio.play(event));
    }
  }, [tasks, now, ready, enabled]);

  // First gesture unlocks audio; later button presses make a quiet click.
  useEffect(() => {
    if (!enabled) {
      return;
    }
    void loadGhostAudio(); // warm the chunk so unlock stays inside the gesture
    const onGesture = (event: Event) => {
      const target = event.target instanceof Element ? event.target : null;
      const wantsClick =
        event.type === "pointerdown" &&
        !!target?.closest("button:not([data-sfx='off'])");
      void loadGhostAudio().then(async (audio) => {
        if (!audio.isRunning()) {
          await audio.unlock();
        } else if (wantsClick) {
          void audio.play("click");
        }
      });
    };
    document.addEventListener("pointerdown", onGesture, true);
    document.addEventListener("keydown", onGesture, true);
    return () => {
      document.removeEventListener("pointerdown", onGesture, true);
      document.removeEventListener("keydown", onGesture, true);
    };
  }, [enabled]);

  /** Turns Sound on if needed and plays the ghost preview (one-tap demo). */
  const preview = useCallback(async () => {
    setEnabled(true);
    const audio = await loadGhostAudio();
    audio.configure({ ...configRef.current, enabled: true });
    if (await audio.unlock()) {
      void audio.play("preview", true);
    }
  }, [setEnabled]);

  /** Sound switch and Mute share one persisted flag (deadline.sound.v1). */
  const setSound = useCallback(
    async (value: boolean) => {
      if (!value) {
        setEnabled(false);
        return;
      }
      setEnabled(true);
      const audio = await loadGhostAudio();
      audio.configure({ ...configRef.current, enabled: true });
      if (await audio.unlock()) {
        void audio.play("click", true);
      }
    },
    [setEnabled],
  );

  return { preview, setSound };
}
