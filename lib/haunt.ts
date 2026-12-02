export const INTENSITIES = ["full", "calm", "off"] as const;
export type HauntIntensity = (typeof INTENSITIES)[number];

export interface HauntSettings {
  intensity: HauntIntensity;
  reduceMotion: boolean;
}

export const DEFAULT_HAUNT_SETTINGS: HauntSettings = {
  intensity: "full",
  reduceMotion: false,
};

export const INTENSITY_LABELS: Record<HauntIntensity, string> = {
  full: "Full",
  calm: "Calm",
  off: "Off",
};

export function isIntensity(value: unknown): value is HauntIntensity {
  return INTENSITIES.includes(value as HauntIntensity);
}

/** Validate untrusted data field by field. Invalid fields fall back to defaults. */
export function normalizeHauntSettings(value: unknown): HauntSettings {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { ...DEFAULT_HAUNT_SETTINGS };
  }
  const record = value as Record<string, unknown>;
  return {
    intensity: isIntensity(record.intensity)
      ? record.intensity
      : DEFAULT_HAUNT_SETTINGS.intensity,
    reduceMotion:
      typeof record.reduceMotion === "boolean"
        ? record.reduceMotion
        : DEFAULT_HAUNT_SETTINGS.reduceMotion,
  };
}

/** Parse the stored JSON string. Never throws. */
export function parseHauntSettings(raw: string | null): HauntSettings {
  if (!raw) {
    return { ...DEFAULT_HAUNT_SETTINGS };
  }
  try {
    return normalizeHauntSettings(JSON.parse(raw));
  } catch {
    return { ...DEFAULT_HAUNT_SETTINGS };
  }
}

export function serializeHauntSettings(settings: HauntSettings): string {
  return JSON.stringify(normalizeHauntSettings(settings));
}

/** Motion is reduced when the OS asks for it or the user turned it on. */
export function isMotionReduced(
  settings: HauntSettings,
  osPrefersReduced: boolean,
): boolean {
  return osPrefersReduced || settings.reduceMotion;
}
