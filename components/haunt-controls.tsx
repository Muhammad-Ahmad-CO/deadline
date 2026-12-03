"use client";

import { Ghost as GhostIcon, Volume2 } from "lucide-react";
import { useRef } from "react";

import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { cn } from "@/lib/utils";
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
  onPreview: () => void;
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
  onPreview,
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
    <section aria-labelledby="haunt-title" className="min-w-0">
      <h3 id="haunt-title" className="flex items-center gap-2 text-xl">
        <GhostIcon aria-hidden="true" className="size-5 text-violet" />
        Haunt controls
      </h3>

      <div className="mt-4 grid justify-items-start gap-2">
        <span id="haunt-intensity-label" className="text-sm font-semibold text-bone-72">
          Haunting intensity
        </span>
        <div
          className="inline-grid max-w-full grid-cols-3 gap-1 rounded-lg border border-border bg-background/60 p-1"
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
              className={cn(
                "min-h-11 min-w-[4.25rem] rounded-md px-3 text-sm font-semibold outline-none transition-[color,background-color,transform] focus-visible:ring-[3px] focus-visible:ring-ring/60 active:scale-[.97]",
                settings.intensity === key
                  ? "bg-mint-18 text-mint"
                  : "text-bone-72 hover:bg-accent hover:text-foreground",
              )}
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
        <p className="m-0 text-sm text-bone-48">
          {INTENSITY_HINT[settings.intensity]}
        </p>
      </div>

      <div className="mt-5 grid gap-4">
        <div className="grid gap-1.5">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="reduce-motion-switch" className="min-h-11 flex-1 cursor-pointer text-sm">
              Reduce motion
            </Label>
            <Switch
              id="reduce-motion-switch"
              checked={settings.reduceMotion}
              disabled={disabled}
              onCheckedChange={onReduceMotion}
            />
          </div>
          <p className="m-0 text-sm text-bone-48">
            {osReduced
              ? "Your system already asks for reduced motion, so it stays reduced."
              : "No floating or travel. Short fades remain."}
          </p>
        </div>
        <div className="grid gap-1.5">
          <div className="flex items-center justify-between gap-3">
            <Label htmlFor="sound-switch" className="min-h-11 flex-1 cursor-pointer text-sm">
              Sound
            </Label>
            <Switch
              id="sound-switch"
              checked={soundEnabled}
              disabled={disabled}
              onCheckedChange={onSound}
            />
          </div>
          <p className="m-0 text-sm text-bone-48">
            Whispers, moans, an overdue drone, clicks and an exorcism chime. Off
            by default, gentle, and quieter with Calm or Reduce motion.
          </p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            data-sfx="off"
            className="justify-self-start"
            disabled={disabled}
            onClick={onPreview}
          >
            <Volume2 aria-hidden="true" />
            Preview ghost sound
          </Button>
        </div>
      </div>
    </section>
  );
}
