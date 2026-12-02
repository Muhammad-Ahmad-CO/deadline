"use client";

import { useState, type FormEvent } from "react";

import {
  PRIORITIES,
  SUBJECTS,
  type Priority,
  type Subject,
  type TaskDraft,
} from "@/types/task";

interface TaskFormProps {
  onAdd: (task: TaskDraft) => void;
  disabled?: boolean;
}

interface FormErrors {
  title?: string;
  deadline?: string;
}

export function TaskForm({ onAdd, disabled = false }: TaskFormProps) {
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState<Subject>("Assignment");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState<Priority>("Medium");
  const [note, setNote] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [pastDeadlinePending, setPastDeadlinePending] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    const nextErrors: FormErrors = {};
    const cleanTitle = title.trim();
    const parsedDeadline = new Date(deadline);

    if (!cleanTitle) {
      nextErrors.title = "Give this task a title so you can identify it later.";
    }
    if (!deadline || !Number.isFinite(parsedDeadline.getTime())) {
      nextErrors.deadline = "Choose a valid deadline date and time.";
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      return;
    }

    if (parsedDeadline.getTime() <= Date.now() && !pastDeadlinePending) {
      setPastDeadlinePending(true);
      return;
    }

    onAdd({
      title: cleanTitle,
      subject,
      deadline: parsedDeadline.toISOString(),
      priority,
      note: note.trim(),
    });

    setTitle("");
    setSubject("Assignment");
    setDeadline("");
    setPriority("Medium");
    setNote("");
    setErrors({});
    setPastDeadlinePending(false);
  };

  const handleDeadlineChange = (value: string) => {
    setDeadline(value);
    setPastDeadlinePending(false);
    setErrors((current) => ({ ...current, deadline: undefined }));
  };

  return (
    <form className="task-form" onSubmit={handleSubmit} noValidate>
      <div className="panel-heading">
        <p className="eyebrow">New deadline</p>
        <h2>Bind a task</h2>
        <p>Give the ghost a deadline. Its form will change as time runs out.</p>
      </div>

      <div className="field">
        <label htmlFor="task-title">Task title</label>
        <input
          id="task-title"
          maxLength={100}
          onChange={(event) => {
            setTitle(event.target.value);
            setErrors((current) => ({ ...current, title: undefined }));
          }}
          type="text"
          value={title}
          aria-describedby={errors.title ? "task-title-error" : undefined}
          aria-invalid={Boolean(errors.title)}
          disabled={disabled}
        />
        {errors.title && (
          <p className="field-error" id="task-title-error" role="alert">
            {errors.title}
          </p>
        )}
      </div>

      <div className="form-row">
        <div className="field">
          <label htmlFor="task-subject">Subject</label>
          <select
            id="task-subject"
            onChange={(event) => setSubject(event.target.value as Subject)}
            value={subject}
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
          <label htmlFor="task-priority">Priority</label>
          <select
            id="task-priority"
            onChange={(event) => setPriority(event.target.value as Priority)}
            value={priority}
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
        <label htmlFor="task-deadline">Deadline</label>
        <input
          id="task-deadline"
          onChange={(event) => handleDeadlineChange(event.target.value)}
          type="datetime-local"
          value={deadline}
          aria-describedby={
            errors.deadline
              ? "task-deadline-error"
              : pastDeadlinePending
                ? "past-deadline-warning"
                : undefined
          }
          aria-invalid={Boolean(errors.deadline)}
          disabled={disabled}
        />
        {errors.deadline && (
          <p className="field-error" id="task-deadline-error" role="alert">
            {errors.deadline}
          </p>
        )}
        {pastDeadlinePending && (
          <div className="past-warning" id="past-deadline-warning" role="alert">
            <strong>This deadline has already passed.</strong>
            <span>
              Submit once more only if you want this task to begin overdue and
              haunt the page.
            </span>
          </div>
        )}
      </div>

      <div className="field">
        <div className="label-row">
          <label htmlFor="task-note">Note</label>
          <span>{note.length}/280</span>
        </div>
        <textarea
          id="task-note"
          maxLength={280}
          onChange={(event) => setNote(event.target.value)}
          rows={3}
          value={note}
          disabled={disabled}
        />
      </div>

      <button className="primary-button" type="submit" disabled={disabled}>
        <svg aria-hidden="true" viewBox="0 0 24 24">
          <path d="M12 4v16M4 12h16" />
        </svg>
        {pastDeadlinePending
          ? "Add overdue task anyway"
          : "Bind task to deadline"}
      </button>
    </form>
  );
}
