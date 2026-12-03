"use client";

import { Volume2, VolumeX } from "lucide-react";

import { cn } from "@/lib/utils";

interface HeaderSoundProps {
  soundEnabled: boolean;
  disabled: boolean;
  onPreview: () => void;
  onMute: () => void;
}

const BUTTON =
  "inline-flex size-11 items-center justify-center rounded-md border border-border outline-none transition-[color,background-color,transform] focus-visible:ring-[3px] focus-visible:ring-ring/60 active:scale-[.97] disabled:opacity-50 [&_svg]:size-5";

/**
 * Speaker: one tap turns Sound on and plays the ghost preview (or replays it).
 * Mute: a pressed toggle that turns Sound off. Both share the persisted flag.
 * data-sfx="off" keeps the generic button click quiet for these two.
 */
export function HeaderSound({
  soundEnabled,
  disabled,
  onPreview,
  onMute,
}: HeaderSoundProps) {
  return (
    <div className="flex items-center gap-1.5 sm:ml-auto" role="group" aria-label="Ghost sound">
      <button
        type="button"
        data-sfx="off"
        className={cn(
          BUTTON,
          "bg-mint-18 text-mint hover:brightness-125",
        )}
        disabled={disabled}
        onClick={onPreview}
        aria-label={
          soundEnabled
            ? "Play ghost sound preview"
            : "Turn sound on and hear the ghost"
        }
        title={soundEnabled ? "Hear the ghost again" : "Hear the ghost"}
      >
        <Volume2 aria-hidden="true" />
      </button>
      <button
        type="button"
        data-sfx="off"
        className={cn(
          BUTTON,
          soundEnabled
            ? "bg-transparent text-bone-72 hover:bg-accent hover:text-foreground"
            : "bg-accent text-foreground",
        )}
        disabled={disabled}
        aria-pressed={!soundEnabled}
        aria-label="Mute sound"
        title={soundEnabled ? "Mute sound" : "Sound is muted"}
        onClick={() => (soundEnabled ? onMute() : onPreview())}
      >
        <VolumeX aria-hidden="true" />
      </button>
    </div>
  );
}
