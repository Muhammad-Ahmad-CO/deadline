import { Ghost } from "@/components/ghost";
import { Button } from "@/components/ui/button";
import type { NearestCard as NearestCardData } from "@/lib/dashboard";
import type { GhostStage } from "@/types/task";

const STAGE_TEXT: Record<GhostStage, string> = {
  dormant: "text-muted-foreground",
  whispering: "text-secondary",
  appearing: "text-primary",
  haunting: "text-[#ff8f7a]",
  overdue: "text-destructive",
  exorcised: "text-primary",
};

interface NearestCardProps {
  card: NearestCardData | null;
  onAdd: () => void;
}

/** The clock text comes from the shared one-second clock via `card`. */
export function NearestCard({ card, onAdd }: NearestCardProps) {
  if (!card) {
    return (
      <div className="flex min-w-0 items-center gap-4">
        <Ghost stage="dormant" variant="hero" live={false} className="w-14 shrink-0" />
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Nearest deadline
          </p>
          <p className="mt-1 font-heading text-lg text-foreground">The room is quiet.</p>
          <Button variant="outline" size="sm" className="mt-2" onClick={onAdd}>
            Add a deadline
          </Button>
        </div>
      </div>
    );
  }

  const units: Record<string, string> = { d: "days", h: "hours", m: "min", s: "sec" };
  const segments = [...card.clock.matchAll(/(\d+)([dhms])/g)];

  return (
    <div className="min-w-0">
      <div className="flex min-w-0 items-center gap-4">
        <Ghost stage={card.stage} variant="hero" live={false} className="w-14 shrink-0" />
        <div className="min-w-0">
          <p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
            Nearest deadline
          </p>
          <p className="mt-1 break-words font-heading text-lg leading-snug text-foreground">
            {card.title}
          </p>
          <p className="mt-0.5 text-xs text-muted-foreground">
            {card.subject} <span aria-hidden="true">/</span>{" "}
            <span className={`font-bold ${STAGE_TEXT[card.stage]}`}>{card.stageLabel}</span>
          </p>
        </div>
      </div>
      <p className="mt-4 text-xs text-muted-foreground">{card.caption}</p>
      <p
        className={`mt-1 flex w-full flex-wrap items-end gap-x-3 gap-y-1 font-heading font-black tabular-nums leading-none ${STAGE_TEXT[card.stage]}`}
        aria-label={card.accessibleLabel}
      >
        {segments.map(([, value, unit]) => (
          <span key={unit} className="flex flex-col items-center" aria-hidden="true">
            <span className="text-[clamp(2.5rem,15vw,4.25rem)] sm:text-5xl">{value}</span>
            <span className="mt-1 font-sans text-[0.65rem] font-bold uppercase tracking-widest text-muted-foreground">
              {units[unit]}
            </span>
          </span>
        ))}
      </p>
    </div>
  );
}
