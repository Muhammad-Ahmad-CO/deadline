import { TriangleAlert } from "lucide-react";

import { Ghost } from "@/components/ghost";
import type { Task } from "@/types/task";

interface HauntedOverlayProps {
  task: Task | null;
}

export function HauntedOverlay({ task }: HauntedOverlayProps) {
  if (!task) {
    return null;
  }

  return (
    <>
      {/* Fixed, 3.4rem tall on mobile and 4.4rem from sm; .has-overdue .site-header keeps the brand below it. */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-50 mx-auto flex min-h-[3.4rem] w-[min(100%,48rem)] items-center gap-3 rounded-b-xl border border-t-0 border-danger bg-card/95 px-3 py-2 shadow-[0_0.8rem_2.5rem_rgb(255_107_107/22%)] min-[421px]:px-4 sm:min-h-[4.4rem] sm:py-3"
        role="status"
        aria-live="polite"
      >
        <span className="grid size-8 shrink-0 sm:size-9 place-items-center rounded-full bg-danger-18 text-danger">
          <TriangleAlert aria-hidden="true" className="size-5" />
        </span>
        <div className="grid min-w-0">
          <strong className="font-heading text-sm leading-tight sm:text-base text-danger">
            Overdue haunting
          </strong>
          <span className="truncate text-xs text-bone-72">
            {task.title} has crossed its deadline.
          </span>
        </div>
      </div>
      <div className="screen-haunt" aria-hidden="true">
        <div className="screen-haunt__fog screen-haunt__fog--one" />
        <div className="screen-haunt__fog screen-haunt__fog--two" />
        <Ghost stage="overdue" className="screen-haunt__ghost" />
      </div>
    </>
  );
}
