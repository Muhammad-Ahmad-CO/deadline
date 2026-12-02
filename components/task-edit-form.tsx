"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";

import { TaskFields } from "@/components/task-fields";
import {
  validateTaskForm,
  valuesFromTask,
  type TaskFormErrors,
  type TaskFormValues,
} from "@/lib/task-edit";
import type { Task, TaskDraft } from "@/types/task";

interface TaskEditFormProps {
  task: Task;
  onSave: (draft: TaskDraft) => void;
  onCancel: () => void;
}

export function TaskEditForm({ task, onSave, onCancel }: TaskEditFormProps) {
  const [values, setValues] = useState<TaskFormValues>(() =>
    valuesFromTask(task),
  );
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [pastDeadlinePending, setPastDeadlinePending] = useState(false);
  // Decision: a completed task can change title, subject, note and priority,
  // but not its deadline, so stats and on-time history cannot be rewritten.
  const deadlineLocked = task.completedAt !== null;

  const handleChange = (patch: Partial<TaskFormValues>) => {
    setValues((current) => ({ ...current, ...patch }));
    if ("title" in patch) {
      setErrors((current) => ({ ...current, title: undefined }));
    }
    if ("deadline" in patch) {
      setPastDeadlinePending(false);
      setErrors((current) => ({ ...current, deadline: undefined }));
    }
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const result = validateTaskForm(values, {
      now: Date.now(),
      pastConfirmed: pastDeadlinePending,
      deadlineLocked,
      lockedDeadline: task.deadline,
      originalDeadline: task.deadline,
    });

    if (result.status === "invalid") {
      setErrors(result.errors);
      return;
    }
    setErrors({});
    if (result.status === "confirm-past") {
      setPastDeadlinePending(true);
      return;
    }
    onSave(result.draft);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLFormElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      onCancel();
    }
  };

  return (
    <form
      className="task-edit-form"
      onSubmit={handleSubmit}
      onKeyDown={handleKeyDown}
      noValidate
      aria-label={`Edit ${task.title}`}
    >
      <TaskFields
        idPrefix={`edit-${task.id.replace(/[^A-Za-z0-9_-]/g, "_")}`}
        values={values}
        errors={errors}
        pastDeadlinePending={pastDeadlinePending}
        onChange={handleChange}
        deadlineLocked={deadlineLocked}
        titleAutoFocus
      />
      <div className="card-actions">
        <button className="action-button action-button--primary" type="submit">
          {pastDeadlinePending ? "Save overdue task anyway" : "Save changes"}
        </button>
        <button className="action-button" type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
