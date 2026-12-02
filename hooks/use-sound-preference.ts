"use client";

import { useEffect, useState } from "react";

import { loadSoundPreference, saveSoundPreference } from "@/lib/storage";

export function useSoundPreference() {
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setSoundEnabled(loadSoundPreference());
    setIsReady(true);
  }, []);

  useEffect(() => {
    if (isReady) {
      saveSoundPreference(soundEnabled);
    }
  }, [isReady, soundEnabled]);

  return { soundEnabled, setSoundEnabled, isReady };
}
