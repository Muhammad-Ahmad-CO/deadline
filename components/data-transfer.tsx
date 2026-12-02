"use client";

import { HardDriveDownload } from "lucide-react";
import { useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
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
    <section aria-labelledby="data-title" className="min-w-0">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h3 id="data-title" className="flex items-center gap-2 text-xl">
          <HardDriveDownload aria-hidden="true" className="size-5 text-mint" />
          Data
        </h3>
        <Badge variant="outline" className="text-bone-72">
          Stays on this device
        </Badge>
      </div>

      <div className="mt-4 flex flex-wrap gap-2">
        <Button
          variant="outline"
          type="button"
          disabled={disabled || tasks.length === 0}
          aria-describedby="export-hint"
          onClick={handleExport}
        >
          Export JSON
        </Button>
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
        <Button
          variant="outline"
          type="button"
          disabled={disabled}
          onClick={() => inputRef.current?.click()}
        >
          Import JSON
        </Button>
      </div>
      <p className="mt-3 text-sm text-bone-72" id="export-hint">
        {tasks.length === 0
          ? "Nothing to export yet. Add a task first."
          : "Export downloads every task as a file. Import accepts that file or a plain list of tasks (2 MB max)."}
      </p>

      {error && (
        <div
          className="mt-3 rounded-md border border-danger bg-danger-18 px-3 py-2.5 text-sm text-foreground [overflow-wrap:anywhere]"
          role="alert"
        >
          {error}
        </div>
      )}

      {pending && (
        <div
          className="mt-3 rounded-md border border-violet/30 bg-violet-18 px-3 py-3 text-sm text-foreground"
          role="group"
          aria-label="Apply imported tasks"
        >
          {pending.confirmReplace ? (
            <>
              <p className="m-0">
                Replace all {plural(tasks.length)} on this device with{" "}
                {plural(dedupeTasks(pending.tasks).tasks.length)} from the file?
                Tasks not in the file are deleted.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  variant="destructive"
                  type="button"
                  autoFocus
                  onClick={() => applyReplace(pending.tasks)}
                >
                  Yes, replace everything
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setPending({ ...pending, confirmReplace: false })}
                >
                  Back
                </Button>
              </div>
            </>
          ) : (
            <>
              <p className="m-0">
                The file has {plural(pending.tasks.length)}. Merge adds new tasks
                and, when an id matches, the file&rsquo;s version wins. Nothing
                else is removed.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button
                  type="button"
                  autoFocus
                  onClick={() => applyMerge(pending.tasks)}
                >
                  Merge
                </Button>
                <Button
                  variant="outline"
                  type="button"
                  onClick={() => setPending({ ...pending, confirmReplace: true })}
                >
                  Replace all
                </Button>
                <Button
                  variant="ghost"
                  type="button"
                  onClick={() => setPending(null)}
                >
                  Cancel
                </Button>
              </div>
            </>
          )}
        </div>
      )}

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {status}
      </p>
      {status && (
        <p className="mt-3 text-sm text-mint" aria-hidden="true">
          {status}
        </p>
      )}
    </section>
  );
}
