"use client";

import {
  PRIORITIES,
  SUBJECTS,
  type Priority,
  type Subject,
} from "@/types/task";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { TaskFormErrors, TaskFormValues } from "@/lib/task-edit";
import { cn } from "@/lib/utils";

/** Native select and textarea styled to match the shadcn Input. */
const CONTROL =
  "min-h-11 w-full min-w-0 rounded-md border border-input bg-card/60 px-3 py-2 text-base text-foreground outline-none transition-[color,border-color] hover:border-violet/50 focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 md:text-sm";
const FIELD = "grid min-w-0 gap-1.5";
const ERROR = "m-0 text-sm text-danger";

interface TaskFieldsProps {
  /** Prefix for element ids so the add and edit forms never collide. */
  idPrefix: string;
  values: TaskFormValues;
  errors: TaskFormErrors;
  pastDeadlinePending: boolean;
  onChange: (patch: Partial<TaskFormValues>) => void;
  disabled?: boolean;
  deadlineLocked?: boolean;
  titleAutoFocus?: boolean;
}

export function TaskFields({
  idPrefix,
  values,
  errors,
  pastDeadlinePending,
  onChange,
  disabled = false,
  deadlineLocked = false,
  titleAutoFocus = false,
}: TaskFieldsProps) {
  const titleId = `${idPrefix}-title`;
  const deadlineId = `${idPrefix}-deadline`;
  const warningId = `${idPrefix}-past-warning`;
  const deadlineDescribedBy = errors.deadline
    ? `${deadlineId}-error`
    : deadlineLocked
      ? `${deadlineId}-locked`
      : pastDeadlinePending
        ? warningId
        : undefined;

  return (
    <>
      <div className={FIELD}>
        <Label htmlFor={titleId}>Task title</Label>
        <Input
          id={titleId}
          maxLength={100}
          onChange={(event) => onChange({ title: event.target.value })}
          type="text"
          value={values.title}
          aria-describedby={errors.title ? `${titleId}-error` : undefined}
          aria-invalid={Boolean(errors.title)}
          disabled={disabled}
          autoFocus={titleAutoFocus}
        />
        {errors.title && (
          <p className={ERROR} id={`${titleId}-error`} role="alert">
            {errors.title}
          </p>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className={FIELD}>
          <Label htmlFor={`${idPrefix}-subject`}>Subject</Label>
          <select
            className={CONTROL}
            id={`${idPrefix}-subject`}
            onChange={(event) =>
              onChange({ subject: event.target.value as Subject })
            }
            value={values.subject}
            disabled={disabled}
          >
            {SUBJECTS.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        <div className={FIELD}>
          <Label htmlFor={`${idPrefix}-priority`}>Priority</Label>
          <select
            className={CONTROL}
            id={`${idPrefix}-priority`}
            onChange={(event) =>
              onChange({ priority: event.target.value as Priority })
            }
            value={values.priority}
            disabled={disabled}
          >
            {PRIORITIES.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div className={FIELD}>
        <Label htmlFor={deadlineId}>Deadline</Label>
        <Input
          id={deadlineId}
          onChange={(event) => onChange({ deadline: event.target.value })}
          type="datetime-local"
          value={values.deadline}
          aria-describedby={deadlineDescribedBy}
          aria-invalid={Boolean(errors.deadline)}
          disabled={disabled || deadlineLocked}
        />
        {deadlineLocked && (
          <p className="m-0 text-sm text-bone-48" id={`${deadlineId}-locked`}>
            Locked. Completed tasks keep their deadline so your on-time history
            stays accurate.
          </p>
        )}
        {errors.deadline && (
          <p className={ERROR} id={`${deadlineId}-error`} role="alert">
            {errors.deadline}
          </p>
        )}
        {pastDeadlinePending && (
          <div
            className="grid gap-1 border-l-[3px] border-danger bg-danger-18 p-3 text-sm text-bone-72"
            id={warningId}
            role="alert"
          >
            <strong className="text-danger">This deadline has already passed.</strong>
            <span>
              Submit once more only if you want this task to be overdue and
              haunt the page.
            </span>
          </div>
        )}
      </div>

      <div className={FIELD}>
        <div className="flex justify-between gap-3">
          <Label htmlFor={`${idPrefix}-note`}>Note</Label>
          <span className="text-sm tabular-nums text-bone-48">{values.note.length}/280</span>
        </div>
        <textarea
          className={cn(CONTROL, "min-h-24 resize-y")}
          id={`${idPrefix}-note`}
          maxLength={280}
          onChange={(event) => onChange({ note: event.target.value })}
          rows={3}
          value={values.note}
          disabled={disabled}
        />
      </div>
    </>
  );
}
