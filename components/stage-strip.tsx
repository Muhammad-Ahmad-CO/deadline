import { Ghost } from "@/components/ghost";
import { STAGE_LABELS } from "@/lib/deadlines";
import { cn } from "@/lib/utils";
import type { GhostStage } from "@/types/task";

export const STAGE_ORDER: GhostStage[] = [
  "dormant",
  "whispering",
  "appearing",
  "haunting",
  "overdue",
  "exorcised",
];

export const STAGE_RULES: Record<GhostStage, string> = {
  dormant: "Over 48h left",
  whispering: "24 to 48h left",
  appearing: "6 to 24h left",
  haunting: "Under 6h left",
  overdue: "Past deadline",
  exorcised: "Completed",
};

/** Live legend of all six ghost stages. The active stage is highlighted. */
export function StageStrip({ active }: { active: GhostStage }) {
  return (
    <ol
      aria-label="Ghost stages"
      className="m-0 grid list-none grid-cols-3 gap-2 p-0 sm:grid-cols-6"
    >
      {STAGE_ORDER.map((stage) => {
        const isActive = stage === active;
        return (
          <li
            key={stage}
            aria-current={isActive ? "step" : undefined}
            className={cn(
              "flex min-w-0 flex-col items-center gap-1 rounded-lg border px-1 pb-2 pt-2 text-center transition-[opacity,border-color,background-color]",
              isActive
                ? "border-primary bg-surface-2 opacity-100"
                : "border-border bg-card opacity-75",
            )}
          >
            <Ghost
              stage={stage}
              variant="hero"
              live={false}
              className="w-9"
            />
            <span
              className={cn(
                "text-xs font-semibold leading-tight",
                isActive ? "text-primary" : "text-foreground",
              )}
            >
              {STAGE_LABELS[stage]}
            </span>
            <span className="text-[0.68rem] leading-tight text-muted-foreground">
              {STAGE_RULES[stage]}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
