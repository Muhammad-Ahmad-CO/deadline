"use client";

import { useRef } from "react";

import {
  INTENSITIES,
  INTENSITY_LABELS,
  type HauntIntensity,
  type HauntSettings,
} from "@/lib/haunt";

interface HauntControlsProps {
  settings: HauntSettings;
  osReduced: boolean;
  soundEnabled: boolean;
  disabled: boolean;
  onIntensity: (intensity: HauntIntensity) => void;
  onReduceMotion: (value: boolean) => void;
  onSound: (value: boolean) => void;
}

const INTENSITY_HINT: Record<HauntIntensity, string> = {
  full: "Fog, flicker, floating ghosts and the overdue screen haunting.",
  calm: "Same ghosts with slower, softer motion and a fainter overlay.",
  off: "Static ghosts only. Stage names and the overdue banner stay.",
};

export function HauntControls({
  settings,
  osReduced,
  soundEnabled,
  disabled,
  onIntensity,
  onReduceMotion,
  onSound,
}: HauntControlsProps) {
  const radios = useRef<(HTMLButtonElement | null)[]>([]);

  const handleKey = (event: React.KeyboardEvent, index: number) => {
    const forward = event.key === "ArrowRight" || event.key === "ArrowDown";
    const backward = event.key === "ArrowLeft" || event.key === "ArrowUp";
    if (!forward && !backward) {
      return;
    }
    event.preventDefault();
    const next =
      (index + (forward ? 1 : -1) + INTENSITIES.length) % INTENSITIES.length;
    onIntensity(INTENSITIES[next]);
    radios.current[next]?.focus();
  };

  return (
    <section className="data-panel haunt-controls" aria-labelledby="haunt-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Atmosphere</p>
          <h2 id="haunt-title">Haunt controls</h2>
        </div>
      </div>

      <div className="haunt-controls__group">
        <span id="haunt-intensity-label" className="haunt-controls__label">
          Haunting intensity
        </span>
        <div
          className="segmented"
          role="radiogroup"
          aria-labelledby="haunt-intensity-label"
        >
          {INTENSITIES.map((key, index) => (
            <button
              key={key}
              ref={(node) => {
                radios.current[index] = node;
              }}
              type="button"
              role="radio"
              className="segmented__option"
              aria-checked={settings.intensity === key}
              tabIndex={settings.intensity === key ? 0 : -1}
              disabled={disabled}
              onClick={() => onIntensity(key)}
              onKeyDown={(event) => handleKey(event, index)}
            >
              {INTENSITY_LABELS[key]}
            </button>
          ))}
        </div>
        <p className="haunt-controls__hint">
          {INTENSITY_HINT[settings.intensity]}
        </p>
      </div>

      <div className="haunt-controls__toggles">
        <div className="haunt-controls__group">
          <button
            type="button"
            className="sound-toggle"
            aria-pressed={settings.reduceMotion}
            disabled={disabled}
            onClick={() => onReduceMotion(!settings.reduceMotion)}
          >
            Reduce motion {settings.reduceMotion ? "on" : "off"}
          </button>
          <p className="haunt-controls__hint">
            {osReduced
              ? "Your system already asks for reduced motion, so it stays reduced."
              : "No floating or travel. Short fades remain."}
          </p>
        </div>
        <div className="haunt-controls__group">
          <button
            type="button"
            className="sound-toggle"
            aria-pressed={soundEnabled}
            disabled={disabled}
            onClick={() => onSound(!soundEnabled)}
          >
            Sound {soundEnabled ? "on" : "off"}
          </button>
          <p className="haunt-controls__hint">
            A short chime when you exorcise a task. Off by default.
          </p>
        </div>
      </div>
    </section>
  );
}
