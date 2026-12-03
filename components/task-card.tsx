"use client";

// Hover glow adapted from Magic UI "Magic Card" (MIT License, Copyright (c) Magic UI),
// https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/magic-card.tsx
// Changed: the original repaints a radial-gradient background on every pointer move;
// here a fixed glow element is moved with transform and faded with opacity, tinted by
// the stage colour (--edge). Mouse only, off for Reduce Motion and haunt Off.

import {
  lazy,
  Suspense,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
} from "react";

import { FlaskConical, Pencil, Trash2, Zap } from "lucide-react";

import { Ghost } from "@/components/ghost";
import { useAmbientMotion } from "@/components/motion-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { TaskEditForm } from "@/components/task-edit-form";
import { getShakePlan, getStageEdge, isShakeActive } from "@/lib/card-style";
import {
  formatDeadline,
  getCountdown,
  getGhostStage,
} from "@/lib/deadlines";
import type { GhostStage, Task, TaskDraft } from "@/types/task";

interface TaskCardProps {
  task: Task;
  now: number;
  isExorcising: boolean;
  isEditing: boolean;
  isSample?: boolean;
  onRemoveSample?: (id: string) => void;
  onExorcise: (id: string) => void;
  onEdit: (id: string) => void;
  onCancelEdit: () => void;
  onSave: (id: string, draft: TaskDraft) => void;
  onDelete: (id: string) => void;
}

const STAGE_COPY: Record<GhostStage, string> = {
  dormant: "The ghost sleeps. There is still time to make a plan.",
  whispering: "tick... tock... the deadline has entered the room.",
  appearing: "The ghost is watching. Start before it grows stronger.",
  haunting: "The haunting has begun. Finish this task now.",
  overdue: "The deadline passed. Exorcise the task to calm the page.",
  exorcised: "The deadline is quiet. This task stays as proof of completion.",
};

const loadBurst = () => import("@/components/exorcism-burst");

// Separate chunk (React.lazy, only mounted client-side while exorcising): fetched on hover or focus of Exorcise, or on first exorcise.
const ExorcismBurst = lazy(loadBurst);

export function TaskCard({
  task,
  now,
  isExorcising,
  isEditing,
  isSample = false,
  onRemoveSample,
  onExorcise,
  onEdit,
  onCancelEdit,
  onSave,
  onDelete,
}: TaskCardProps) {
  const stage = getGhostStage(task, now);
  const countdown = getCountdown(task.deadline, now);
  const [eyeOffset, setEyeOffset] = useState({ x: 0, y: 0 });
  const [confirmingDelete, setConfirmingDelete] = useState(false);
  const editButtonRef = useRef<HTMLButtonElement>(null);
  const deleteButtonRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLDivElement>(null);
  const spotlightRef = useRef<HTMLSpanElement>(null);
  const restoreEditFocus = useRef(false);
  const restoreDeleteFocus = useRef(false);
  const edge = getStageEdge(stage);
  const motion = useAmbientMotion();
  const shakePlan = getShakePlan(stage, motion);
  const shaking = isShakeActive(shakePlan, now);
  const tracksPointer = ["appearing", "haunting", "overdue"].includes(stage);

  useEffect(() => {
    if (!isEditing && restoreEditFocus.current) {
      restoreEditFocus.current = false;
      editButtonRef.current?.focus();
    }
  }, [isEditing]);

  useEffect(() => {
    if (confirmingDelete) {
      confirmRef.current?.focus();
    } else if (restoreDeleteFocus.current) {
      restoreDeleteFocus.current = false;
      deleteButtonRef.current?.focus();
    }
  }, [confirmingDelete]);

  const finishEdit = () => {
    restoreEditFocus.current = true;
  };

  const handlePointerMove = (event: PointerEvent<HTMLElement>) => {
    // Haunted hover glow (Magic UI Magic Card idea): move the glow by transform only.
    if (event.pointerType === "mouse" && spotlightRef.current) {
      const box = event.currentTarget.getBoundingClientRect();
      spotlightRef.current.style.transform = `translate3d(${event.clientX - box.left}px, ${event.clientY - box.top}px, 0) translate(-50%, -50%)`;
    }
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
      className={`task-card task-card--${stage}${isEditing ? " task-card--editing" : ""}${isExorcising ? " is-exorcising" : ""}${shaking ? " task-card--shake" : ""}`}
      style={
        {
          "--edge": edge.color,
          "--shake-x": `${shakePlan.amplitude}px`,
        } as CSSProperties
      }
      onPointerLeave={() => setEyeOffset({ x: 0, y: 0 })}
      onPointerMove={handlePointerMove}
    >
      <span className="task-card__edge" aria-hidden="true" />
      <span
        className="task-card__spotlight"
        aria-hidden="true"
        ref={spotlightRef}
      />
      <div className="task-card__content">
        <div className="task-card__top">
          <div className="task-card__heading">
            <div className="task-card__meta">
              <Badge
                variant="outline"
                className="task-card__stage"
                style={{ color: edge.color, borderColor: edge.color }}
              >
                {edge.label}
              </Badge>
              <span className="task-card__subject">{task.subject}</span>
              {isSample && (
                <Badge variant="outline">
                  <FlaskConical aria-hidden="true" />
                  Sample
                </Badge>
              )}
              <span
                className={`priority priority--${task.priority.toLowerCase()}`}
              >
                {task.priority} priority
              </span>
            </div>
            {!isEditing && <h3>{task.title}</h3>}
          </div>
          {!isEditing && (
            <div
              className="task-card__apparition"
              aria-label={`${edge.label} ghost`}
            >
              <Ghost stage={stage} eyeOffset={eyeOffset} />
            </div>
          )}
        </div>

        {isEditing ? (
          <TaskEditForm
            task={task}
            onSave={(draft) => {
              finishEdit();
              onSave(task.id, draft);
            }}
            onCancel={() => {
              finishEdit();
              onCancelEdit();
            }}
          />
        ) : (
          <>
            {task.note && <p className="task-note">{task.note}</p>}

            <div className="deadline-detail">
              <svg aria-hidden="true" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="8" />
                <path d="M12 7v5l3 2" />
              </svg>
              <time dateTime={task.deadline}>
                {formatDeadline(task.deadline)}
              </time>
            </div>

            <div className="stage-copy">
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
                <div className="task-card__actions">
                  <Button
                    type="button"
                    onClick={() => onExorcise(task.id)}
                    onPointerEnter={() => void loadBurst()}
                    onFocus={() => void loadBurst()}
                    disabled={isExorcising}
                  >
                    <Zap aria-hidden="true" />
                    Exorcise
                  </Button>
                </div>
              </>
            )}

            {confirmingDelete ? (
              <div
                className="delete-confirm"
                role="group"
                aria-labelledby={`delete-${task.id.replace(/[^A-Za-z0-9_-]/g, "_")}`}
                tabIndex={-1}
                ref={confirmRef}
                onKeyDown={(event) => {
                  if (event.key === "Escape") {
                    restoreDeleteFocus.current = true;
                    setConfirmingDelete(false);
                  }
                }}
              >
                <p id={`delete-${task.id.replace(/[^A-Za-z0-9_-]/g, "_")}`}>
                  Delete this task? This cannot be undone.
                </p>
                <div className="task-card__actions">
                  <Button
                    type="button"
                    variant="destructive"
                    onClick={() => onDelete(task.id)}
                  >
                    Confirm delete
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      restoreDeleteFocus.current = true;
                      setConfirmingDelete(false);
                    }}
                  >
                    Keep
                  </Button>
                </div>
              </div>
            ) : (
              <div className="task-card__actions task-card__actions--secondary">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  ref={editButtonRef}
                  onClick={() => onEdit(task.id)}
                  aria-label={`Edit ${task.title}`}
                >
                  <Pencil aria-hidden="true" />
                  Edit
                </Button>
                {isSample && onRemoveSample ? (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="task-card__danger"
                    onClick={() => onRemoveSample(task.id)}
                    aria-label={`Remove sample ${task.title}`}
                  >
                    <Trash2 aria-hidden="true" />
                    Remove sample
                  </Button>
                ) : (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="task-card__danger"
                    ref={deleteButtonRef}
                    onClick={() => setConfirmingDelete(true)}
                    aria-label={`Delete ${task.title}`}
                  >
                    <Trash2 aria-hidden="true" />
                    Delete
                  </Button>
                )}
              </div>
            )}
          </>
        )}
      </div>

      {isExorcising && (
        <Suspense fallback={null}>
          <ExorcismBurst taskId={task.id} xp={task.xpAwarded ?? 0} />
        </Suspense>
      )}
    </article>
  );
}
