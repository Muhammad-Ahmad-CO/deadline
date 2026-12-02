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

  return (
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
        <p className="mt-2 text-xs text-muted-foreground">{card.caption}</p>
        <p
          className={`font-heading text-2xl leading-tight tabular-nums sm:text-3xl ${STAGE_TEXT[card.stage]}`}
          aria-label={card.accessibleLabel}
        >
          {card.clock}
        </p>
      </div>
    </div>
  );
}
