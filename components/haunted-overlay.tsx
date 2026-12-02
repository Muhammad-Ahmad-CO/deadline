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
      <div className="overdue-banner" role="status" aria-live="polite">
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M12 3 2.8 20h18.4L12 3Z" />
          <path d="M12 9v5m0 3v.2" />
        </svg>
        <div>
          <strong>Overdue haunting</strong>
          <span>{task.title} has crossed its deadline.</span>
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
