"use client";

import { useState, type FormEvent } from "react";

import { Plus } from "lucide-react";

import { TaskFields } from "@/components/task-fields";
import {
  validateTaskForm,
  type TaskFormErrors,
  type TaskFormValues,
} from "@/lib/task-edit";
import { Button } from "@/components/ui/button";
import type { TaskDraft } from "@/types/task";

interface TaskFormProps {
  onAdd: (task: TaskDraft) => void;
  disabled?: boolean;
}

const EMPTY_VALUES: TaskFormValues = {
  title: "",
  subject: "Assignment",
  deadline: "",
  priority: "Medium",
  note: "",
};

export function TaskForm({ onAdd, disabled = false }: TaskFormProps) {
  const [values, setValues] = useState<TaskFormValues>(EMPTY_VALUES);
  const [errors, setErrors] = useState<TaskFormErrors>({});
  const [pastDeadlinePending, setPastDeadlinePending] = useState(false);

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

    onAdd(result.draft);
    setValues(EMPTY_VALUES);
    setPastDeadlinePending(false);
  };

  return (
    <form className="grid gap-4 p-4 sm:p-5" onSubmit={handleSubmit} noValidate>
      <div>
        <p className="eyebrow">New deadline</p>
        <h2 className="mb-2 text-[clamp(1.7rem,5vw,2.25rem)]">Bind a task</h2>
        <p className="m-0 text-sm text-bone-48">
          Give the ghost a deadline. Its form will change as time runs out.
        </p>
      </div>

      <TaskFields
        idPrefix="task"
        values={values}
        errors={errors}
        pastDeadlinePending={pastDeadlinePending}
        onChange={handleChange}
        disabled={disabled}
      />

      <Button className="w-full" type="submit" disabled={disabled}>
        <Plus aria-hidden="true" />
        {pastDeadlinePending
          ? "Add overdue task anyway"
          : "Bind task to deadline"}
      </Button>
    </form>
  );
}
