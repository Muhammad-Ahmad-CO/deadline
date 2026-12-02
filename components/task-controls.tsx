"use client";

import { CalendarDays, Search, X } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { FILTERS, FILTER_LABELS, type TaskFilter } from "@/lib/filters";
import type { DayUrgency, WeekDay } from "@/lib/week";
import { cn } from "@/lib/utils";

interface TaskControlsProps {
  query: string;
  onQuery: (value: string) => void;
  filter: TaskFilter;
  onFilter: (filter: TaskFilter) => void;
  counts: Record<TaskFilter, number> | null;
  weekDays: WeekDay[];
  selectedDay: string | null;
  selectedDayLabel: string | null;
  onToggleDay: (key: string) => void;
  onClearDay: () => void;
  earlierCount: number;
  onEarlier: () => void;
  visibleCount: number;
  totalCount: number;
}

const PRESSED =
  "aria-pressed:border-mint aria-pressed:bg-mint-18 aria-pressed:text-bone";

const MARKER: Record<DayUrgency, string> = {
  none: "bg-bone-48/30",
  active: "bg-violet",
  overdue: "bg-danger shadow-[0_0_8px_rgb(255_107_107/55%)]",
  done: "bg-mint",
};

function describeDay(day: WeekDay): string {
  if (day.count === 0) {
    return `${day.fullLabel}, no deadlines`;
  }
  const suffix =
    day.urgency === "overdue"
      ? ", overdue"
      : day.urgency === "done"
        ? ", all exorcised"
        : "";
  return `${day.fullLabel}, ${day.count} ${day.count === 1 ? "task" : "tasks"} due${suffix}`;
}

export function TaskControls({
  query,
  onQuery,
  filter,
  onFilter,
  counts,
  weekDays,
  selectedDay,
  selectedDayLabel,
  onToggleDay,
  onClearDay,
  earlierCount,
  onEarlier,
  visibleCount,
  totalCount,
}: TaskControlsProps) {
  return (
    <div className="mb-4 grid gap-3">
      <div className="grid min-w-0 gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
        <div className="grid min-w-0 gap-1.5">
          <label
            htmlFor="task-search"
            className="text-xs font-semibold tracking-wide text-bone-72"
          >
            Search titles
          </label>
          <div className="relative">
            <Search
              aria-hidden="true"
              className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-bone-48"
            />
            <Input
              id="task-search"
              type="text"
              value={query}
              placeholder="Search by title"
              autoComplete="off"
              className="pl-9 pr-11"
              onChange={(event) => onQuery(event.target.value)}
            />
            {query && (
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label="Clear search"
                className="absolute right-0 top-0 text-bone-72"
                onClick={() => {
                  onQuery("");
                  document.getElementById("task-search")?.focus();
                }}
              >
                <X aria-hidden="true" />
              </Button>
            )}
          </div>
        </div>
        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filter tasks"
        >
          {FILTERS.map((key) => (
            <Button
              key={key}
              type="button"
              variant="outline"
              aria-pressed={filter === key}
              className={cn("rounded-full bg-surface-72 px-3.5 text-bone-72", PRESSED)}
              onClick={() => onFilter(key)}
            >
              {FILTER_LABELS[key]}
              <Badge
                variant="outline"
                className={cn(
                  "min-w-6 border-transparent bg-black/30 px-1.5 tabular-nums text-bone-72",
                  filter === key && "text-mint",
                )}
              >
                {counts?.[key] ?? 0}
              </Badge>
            </Button>
          ))}
        </div>
      </div>

      <div className="grid min-w-0 gap-2.5" role="group" aria-label="Next 7 days">
        <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-bone-72">
          <CalendarDays aria-hidden="true" className="size-4 text-violet" />
          Next 7 days
        </p>
        <ul className="m-0 grid list-none grid-cols-7 gap-1 p-0 sm:gap-1.5">
          {weekDays.map((day) => (
            <li key={day.key} className="min-w-0">
              <Button
                type="button"
                variant="outline"
                aria-pressed={selectedDay === day.key}
                aria-label={describeDay(day)}
                className={cn(
                  "h-auto min-h-[4.6rem] w-full flex-col gap-1 rounded-lg bg-surface-72 px-0.5 py-2 md:min-h-[5.4rem]",
                  day.isToday && "border-violet/60",
                  day.urgency === "none" && "opacity-60",
                  PRESSED,
                  "aria-pressed:opacity-100",
                )}
                onClick={() => onToggleDay(day.key)}
              >
                <span className="text-[0.64rem] font-bold uppercase leading-none text-bone-72 md:text-xs">
                  {day.weekday}
                </span>
                <span className="text-[0.64rem] font-normal leading-none text-bone-48 md:text-xs">
                  {day.dateLabel}
                </span>
                <span
                  aria-hidden="true"
                  className={cn("h-1 w-4 rounded-full", MARKER[day.urgency])}
                />
                <span
                  aria-hidden="true"
                  className="font-heading text-lg leading-none tabular-nums"
                >
                  {day.count}
                </span>
              </Button>
            </li>
          ))}
        </ul>
        {(earlierCount > 0 || (selectedDay && selectedDayLabel)) && (
          <div className="flex min-w-0 flex-wrap gap-2">
            {earlierCount > 0 && (
              <Button
                type="button"
                variant="outline"
                className="max-w-full rounded-full border-danger/45 bg-danger-18 px-3.5 text-bone"
                onClick={onEarlier}
              >
                Earlier
                <span className="tabular-nums text-danger">
                  {earlierCount} overdue
                </span>
              </Button>
            )}
            {selectedDay && selectedDayLabel && (
              <Button
                type="button"
                variant="outline"
                className="max-w-full rounded-full border-mint bg-mint-18 px-3.5 text-bone"
                onClick={onClearDay}
                aria-label={`Remove day filter, ${selectedDayLabel}`}
              >
                {selectedDayLabel}
                <X aria-hidden="true" className="text-mint" />
              </Button>
            )}
          </div>
        )}
      </div>
      <p className="sr-only" aria-live="polite">
        {visibleCount} of {totalCount} tasks shown.
      </p>
    </div>
  );
}
