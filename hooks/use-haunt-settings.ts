"use client";

import { useEffect, useState } from "react";

import {
  DEFAULT_HAUNT_SETTINGS,
  isMotionReduced,
  type HauntSettings,
} from "@/lib/haunt";
import { loadHauntSettings, saveHauntSettings } from "@/lib/storage";

const QUERY = "(prefers-reduced-motion: reduce)";

export function useHauntSettings() {
  const [settings, setSettings] = useState<HauntSettings>(
    DEFAULT_HAUNT_SETTINGS,
  );
  const [osReduced, setOsReduced] = useState(false);
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    setSettings(loadHauntSettings());
    const media = window.matchMedia(QUERY);
    setOsReduced(media.matches);
    setIsReady(true);
    const onChange = (event: MediaQueryListEvent) =>
      setOsReduced(event.matches);
    media.addEventListener("change", onChange);
    return () => media.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!isReady) {
      return;
    }
    const root = document.documentElement;
    root.dataset.haunt = settings.intensity;
    root.dataset.motion = isMotionReduced(settings, osReduced)
      ? "reduced"
      : "full";
    saveHauntSettings(settings);
  }, [isReady, settings, osReduced]);

  return { settings, setSettings, osReduced, isReady };
}
