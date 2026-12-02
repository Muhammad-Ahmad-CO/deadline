"use client";

import { useRef, useState } from "react";

import {
  buildExport,
  dedupeTasks,
  getExportFilename,
  mergeTasks,
  parseImport,
} from "@/lib/transfer";
import type { Task } from "@/types/task";

interface DataTransferProps {
  tasks: Task[];
  disabled: boolean;
  onApply: (tasks: Task[]) => void;
}

type Pending = { tasks: Task[]; confirmReplace: boolean } | null;

const plural = (count: number) => `${count} ${count === 1 ? "task" : "tasks"}`;

export function DataTransfer({ tasks, disabled, onApply }: DataTransferProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState<Pending>(null);

  const handleExport = () => {
    const now = new Date();
    const blob = new Blob([JSON.stringify(buildExport(tasks, now), null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = getExportFilename(now);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    setError(null);
    setStatus(`Exported ${plural(tasks.length)}.`);
  };

  const finish = (message: string, next: Task[]) => {
    onApply(next);
    setPending(null);
    setError(null);
    setStatus(message);
  };

  const applyMerge = (incoming: Task[]) => {
    const { tasks: merged, summary } = mergeTasks(tasks, incoming);
    finish(
      `Import finished. Added ${summary.added}, updated ${summary.updated}, skipped ${summary.skipped}.`,
      merged,
    );
  };

  const applyReplace = (incoming: Task[]) => {
    const { tasks: unique, skipped } = dedupeTasks(incoming);
    finish(
      `Import finished. Replaced your tasks with ${plural(unique.length)}. Added ${unique.length}, updated 0, skipped ${skipped}.`,
      unique,
    );
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) {
      return;
    }
    setPending(null);
    setStatus("");

    let text: string;
    try {
      text = await file.text();
    } catch {
      setError("This file could not be read, so nothing was imported.");
      return;
    }

    const result = parseImport(text, file.size);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    if (tasks.length === 0) {
      applyMerge(result.tasks);
    } else {
      setError(null);
      setPending({ tasks: result.tasks, confirmReplace: false });
    }
  };

  return (
    <section className="data-panel" aria-labelledby="data-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Backup</p>
          <h2 id="data-title">Data</h2>
        </div>
        <span>Stays on this device</span>
      </div>

      <div className="data-panel__actions">
        <button
          className="text-button"
          type="button"
          disabled={disabled || tasks.length === 0}
          aria-describedby="export-hint"
          onClick={handleExport}
        >
          Export JSON
        </button>
        <input
          ref={inputRef}
          id="import-file"
          className="sr-only"
          type="file"
          accept=".json,application/json"
          tabIndex={-1}
          aria-label="Choose a JSON file to import"
          onChange={(event) => {
            void handleFile(event.target.files?.[0]);
            event.target.value = "";
          }}
        />
        <button
          className="text-button"
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          Import JSON
        </button>
      </div>
      <p className="data-panel__hint" id="export-hint">
        {tasks.length === 0
          ? "Nothing to export yet. Add a task first."
          : "Export downloads every task as a file. Import accepts that file or a plain list of tasks (2 MB max)."}
      </p>

      {error && (
        <div className="data-panel__error" role="alert">
          {error}
        </div>
      )}

      {pending && (
        <div className="data-panel__choice" role="group" aria-label="Apply imported tasks">
          {pending.confirmReplace ? (
            <>
              <p>
                Replace all {plural(tasks.length)} on this device with{" "}
                {plural(dedupeTasks(pending.tasks).tasks.length)} from the file?
                Tasks not in the file are deleted.
              </p>
              <div className="data-panel__actions">
                <button
                  className="text-button text-button--danger"
                  type="button"
                  autoFocus
                  onClick={() => applyReplace(pending.tasks)}
                >
                  Yes, replace everything
                </button>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => setPending({ ...pending, confirmReplace: false })}
                >
                  Back
                </button>
              </div>
            </>
          ) : (
            <>
              <p>
                The file has {plural(pending.tasks.length)}. Merge adds new tasks
                and, when an id matches, the file&rsquo;s version wins. Nothing
                else is removed.
              </p>
              <div className="data-panel__actions">
                <button
                  className="text-button"
                  type="button"
                  autoFocus
                  onClick={() => applyMerge(pending.tasks)}
                >
                  Merge
                </button>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => setPending({ ...pending, confirmReplace: true })}
                >
                  Replace all
                </button>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => setPending(null)}
                >
                  Cancel
                </button>
              </div>
            </>
          )}
        </div>
      )}

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {status}
      </p>
      {status && (
        <p className="data-panel__status" aria-hidden="true">
          {status}
        </p>
      )}
    </section>
  );
}
