"use client";

import { useState, type CSSProperties, type PointerEvent } from "react";

import { Ghost } from "@/components/ghost";
import {
  formatDeadline,
  getCountdown,
  getGhostStage,
  STAGE_LABELS,
} from "@/lib/deadlines";
import type { GhostStage, Task } from "@/types/task";

interface TaskCardProps {
  task: Task;
  now: number;
  isExorcising: boolean;
  onExorcise: (id: string) => void;
}

const STAGE_COPY: Record<GhostStage, string> = {
  dormant: "The ghost sleeps. There is still time to make a plan.",
  whispering: "tick... tock... the deadline has entered the room.",
  appearing: "The ghost is watching. Start before it grows stronger.",
  haunting: "The haunting has begun. Finish this task now.",
  overdue: "The deadline passed. Exorcise the task to calm the page.",
  exorcised: "The deadline is quiet. This task stays as proof of completion.",
};

const PARTICLES = Array.from({ length: 12 }, (_, index) => index);

export function TaskCard({
  task,
  now,
  isExorcising,
  onExorcise,
}: TaskCardProps) {
  const stage = getGhostStage(task, now);
  const countdown = getCountdown(task.deadline, now);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const tracksPointer = ["appearing", "haunting", "overdue"].includes(stage);

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    if (!tracksPointer) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const normalizedX = (event.clientX - bounds.left) / bounds.width - 0.5;
    const normalizedY = (event.clientY - bounds.top) / bounds.height - 0.5;
    setEyeOffset({
      x: Math.max(-4, Math.min(4, normalizedX * 8)),
      y: Math.max(-3, Math.min(3, normalizedY * 6)),
    });
  };

  return (
    <article
      className={`task-card task-card--${stage}${isExorcising ? " is-exorcising" : ""}`}
      onPointerLeave={() => setEyeOffset({ x: 0, y: 0 })}
      onPointerMove={handlePointerMove}
    >
      <div className="task-card__content">
        <div className="task-card__meta">
          <span>{task.subject}</span>
          <span className={`priority priority--${task.priority.toLowerCase()}`}>
            {task.priority} priority
          </span>
        </div>

        <h3>{task.title}</h3>
        {task.note && <p className="task-note">{task.note}</p>}

        <div className="deadline-detail">
          <svg aria-hidden="true" viewBox="0 0 24 24">
            <circle cx="12" cy="12" r="8" />
            <path d="M12 7v5l3 2" />
          </svg>
          <time dateTime={task.deadline}>{formatDeadline(task.deadline)}</time>
        </div>

        <div className="stage-copy">
          <span className="stage-name">{STAGE_LABELS[stage]}</span>
          <p>{STAGE_COPY[stage]}</p>
        </div>

        {stage === "exorcised" ? (
          <div className="completed-detail">
            <span>
              Completed {formatDeadline(task.completedAt ?? task.deadline)}
            </span>
            <strong>+{task.xpAwarded} XP</strong>
          </div>
        ) : (
          <>
            <div
              className="countdown"
              aria-label={countdown.accessibleLabel}
              data-overdue={countdown.isOverdue}
            >
              <span>
                {countdown.isOverdue ? "Overdue by" : "Time remaining"}
              </span>
              <strong aria-hidden="true">{countdown.clockLabel}</strong>
            </div>
            <button
              className="exorcise-button"
              type="button"
              onClick={() => onExorcise(task.id)}
              disabled={isExorcising}
            >
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <path d="m13 2-8 12h6l-1 8 9-13h-6V2Z" />
              </svg>
              Exorcise
            </button>
          </>
        )}
      </div>

      <div
        className="task-card__apparition"
        aria-label={`${STAGE_LABELS[stage]} ghost`}
      >
        <Ghost stage={stage} eyeOffset={eyeOffset} />
      </div>

      {isExorcising && (
        <div className="particle-burst" aria-hidden="true">
          {PARTICLES.map((particle) => {
            const angle = (particle / PARTICLES.length) * Math.PI * 2;
            const distance = 54 + (particle % 3) * 13;
            const style = {
              "--particle-x": `${Math.cos(angle) * distance}px`,
              "--particle-y": `${Math.sin(angle) * distance}px`,
              "--particle-delay": `${(particle % 4) * 22}ms`,
            } as CSSProperties;

            return <span key={particle} style={style} />;
          })}
        </div>
      )}
    </article>
  );
}
