"use client";

import {
  PRIORITIES,
  SUBJECTS,
  type Priority,
  type Subject,
} from "@/types/task";
import type { TaskFormErrors, TaskFormValues } from "@/lib/task-edit";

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
      <div className="field">
        <label htmlFor={titleId}>Task title</label>
        <input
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
          <p className="field-error" id={`${titleId}-error`} role="alert">
            {errors.title}
          </p>
        )}
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor={`${idPrefix}-subject`}>Subject</label>
          <select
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

        <div className="field">
          <label htmlFor={`${idPrefix}-priority`}>Priority</label>
          <select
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

      <div className="field">
        <label htmlFor={deadlineId}>Deadline</label>
        <input
          id={deadlineId}
          onChange={(event) => onChange({ deadline: event.target.value })}
          type="datetime-local"
          value={values.deadline}
          aria-describedby={deadlineDescribedBy}
          aria-invalid={Boolean(errors.deadline)}
          disabled={disabled || deadlineLocked}
        />
        {deadlineLocked && (
          <p className="field-hint" id={`${deadlineId}-locked`}>
            Locked. Completed tasks keep their deadline so your on-time history
            stays accurate.
          </p>
        )}
        {errors.deadline && (
          <p className="field-error" id={`${deadlineId}-error`} role="alert">
            {errors.deadline}
          </p>
        )}
        {pastDeadlinePending && (
          <div className="past-warning" id={warningId} role="alert">
            <strong>This deadline has already passed.</strong>
            <span>
              Submit once more only if you want this task to be overdue and
              haunt the page.
            </span>
          </div>
        )}
      </div>

      <div className="field">
        <div className="label-row">
          <label htmlFor={`${idPrefix}-note`}>Note</label>
          <span>{values.note.length}/280</span>
        </div>
        <textarea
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
