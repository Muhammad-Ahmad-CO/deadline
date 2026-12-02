"use client";

import { useEffect, useRef, useState } from "react";

import { DataTransfer } from "@/components/data-transfer";
import { Ghost } from "@/components/ghost";
import { Graveyard } from "@/components/graveyard";
import { HauntControls } from "@/components/haunt-controls";
import { HauntedOverlay } from "@/components/haunted-overlay";
import { RemindersPanel } from "@/components/reminders-panel";
import { TaskCard } from "@/components/task-card";
import { TaskForm } from "@/components/task-form";
import { useDeadlineClock } from "@/hooks/use-deadline-clock";
import { useReminders } from "@/hooks/use-reminders";
import { usePersistedTasks } from "@/hooks/use-persisted-tasks";
import { useHauntSettings } from "@/hooks/use-haunt-settings";
import { useSoundPreference } from "@/hooks/use-sound-preference";
import {
  getCountdown,
  getGhostStage,
  getNearestActiveTask,
  getXpAward,
} from "@/lib/deadlines";
import {
  FILTERS,
  FILTER_LABELS,
  getFilterCounts,
  getVisibleTasks,
  type TaskFilter,
} from "@/lib/filters";
import { getGraveyardEntries } from "@/lib/graveyard";
import { getDashboardStats } from "@/lib/stats";
import { countEarlierOverdue, getWeekDays } from "@/lib/week";
import { createTaskId } from "@/lib/ids";
import { applyTaskEdit } from "@/lib/task-edit";
import { playExorcismSound } from "@/lib/sound";
import type { Task, TaskDraft } from "@/types/task";

export function DeadlineApp() {
  const { tasks, setTasks, isReady, storageError } = usePersistedTasks();
  const {
    soundEnabled,
    setSoundEnabled,
    isReady: soundReady,
  } = useSoundPreference();
  const haunt = useHauntSettings();
  const now = useDeadlineClock();
  const reminders = useReminders(tasks, now, isReady);
  const [exorcisingIds, setExorcisingIds] = useState<Set<string>>(new Set());
  const [announcement, setAnnouncement] = useState("");
  const [filter, setFilter] = useState<TaskFilter>("all");
  const [query, setQuery] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const animationTimers = useRef<number[]>([]);

  useEffect(() => {
    const timers = animationTimers.current;
    return () => timers.forEach((timer) => window.clearTimeout(timer));
  }, []);

  const handleAdd = (draft: TaskDraft) => {
    const createdAt = new Date().toISOString();
    const task: Task = {
      ...draft,
      id: createTaskId(),
      createdAt,
      completedAt: null,
      xpAwarded: 0,
    };

    setTasks((current) => [task, ...current]);
    setAnnouncement(`${task.title} was bound to its deadline.`);
  };

  const handleSave = (taskId: string, draft: TaskDraft) => {
    const task = tasks.find((candidate) => candidate.id === taskId);
    if (!task) {
      setEditingId(null);
      return;
    }

    const updated = applyTaskEdit(task, draft);
    setTasks((current) =>
      current.map((candidate) =>
        candidate.id === taskId ? updated : candidate,
      ),
    );
    if (updated.deadline !== task.deadline) {
      reminders.resetTask(taskId);
    }
    setEditingId(null);
    setAnnouncement(`${updated.title} was updated.`);
  };

  const handleDelete = (taskId: string) => {
    const task = tasks.find((candidate) => candidate.id === taskId);
    if (!task) {
      return;
    }

    setTasks((current) =>
      current.filter((candidate) => candidate.id !== taskId),
    );
    setEditingId((current) => (current === taskId ? null : current));
    setAnnouncement(`${task.title} was deleted.`);
    // The deleted card unmounts, so move focus to the list heading.
    document.getElementById("bound-tasks-title")?.focus();
  };

  const handleExorcise = (taskId: string) => {
    const task = tasks.find((candidate) => candidate.id === taskId);
    if (!task || task.completedAt) {
      return;
    }

    const completedAt = Date.now();
    const stage = getGhostStage(task, completedAt);
    if (stage === "exorcised") {
      return;
    }

    const xpAwarded = getXpAward(task.priority, stage);
    setExorcisingIds((current) => new Set(current).add(taskId));
    setTasks((current) =>
      current.map((candidate) =>
        candidate.id === taskId && !candidate.completedAt
          ? {
              ...candidate,
              completedAt: new Date(completedAt).toISOString(),
              xpAwarded,
            }
          : candidate,
      ),
    );
    setAnnouncement(`${task.title} was exorcised. You earned ${xpAwarded} XP.`);

    if (soundEnabled) {
      void playExorcismSound();
    }

    const timer = window.setTimeout(() => {
      setExorcisingIds((current) => {
        const next = new Set(current);
        next.delete(taskId);
        return next;
      });
    }, 900);
    animationTimers.current.push(timer);
  };

  const currentTime = now ?? 0;
  const overdueTask =
    now === null
      ? null
      : (tasks
          .filter((task) => getGhostStage(task, now) === "overdue")
          .sort((a, b) => Date.parse(a.deadline) - Date.parse(b.deadline))[0] ??
        null);
  const nearestTask = getNearestActiveTask(tasks);
  const nearestCountdown =
    nearestTask && now !== null
      ? getCountdown(nearestTask.deadline, now)
      : null;
  const totalXp = tasks.reduce((total, task) => total + task.xpAwarded, 0);
  const ready = isReady && now !== null;
  const dash = ready ? getDashboardStats(tasks, now) : null;
  const visibleTasks =
    now === null ? [] : getVisibleTasks(tasks, filter, query, now, selectedDay);
  const filterCounts =
    now === null ? null : getFilterCounts(tasks, query, now, selectedDay);
  const weekDays = now === null ? [] : getWeekDays(tasks, now);
  const earlierCount = now === null ? 0 : countEarlierOverdue(tasks, now);
  const selectedDayLabel =
    weekDays.find((day) => day.key === selectedDay)?.fullLabel ?? null;
  const toggleDay = (key: string) =>
    setSelectedDay((current) => (current === key ? null : key));
  const showEarlier = () => {
    setSelectedDay(null);
    setFilter("overdue");
  };
  const resetFilters = () => {
    setFilter("all");
    setQuery("");
    setSelectedDay(null);
    // The Reset button unmounts once tasks show again, so keep focus in the controls.
    document.getElementById("task-search")?.focus();
  };
  const dim = (value: string | number | undefined) =>
    dash ? String(value) : "-";
  const stats: {
    label: string;
    value: string;
    hint: string;
    tone?: "danger" | "mint";
  }[] = [
    {
      label: "Total",
      value: dim(dash?.total),
      hint: "All tasks, active and finished",
    },
    {
      label: "Overdue",
      value: dim(dash?.overdue),
      hint: "Active tasks past their deadline",
      tone: dash && dash.overdue > 0 ? "danger" : undefined,
    },
    {
      label: "Exorcised",
      value: dim(dash?.exorcised),
      hint: "Completed tasks",
    },
    {
      label: "On-time rate",
      value: !dash
        ? "-"
        : dash.onTimeRate === null
          ? "No data"
          : `${dash.onTimeRate}%`,
      hint:
        dash && dash.onTimeRate !== null
          ? `${dash.onTimeCount} of ${dash.exorcised} done by deadline`
          : "Exorcise a task to start measuring",
    },
    {
      label: "Current streak",
      value: dim(dash?.currentStreak),
      hint: "Latest completions in a row finished on time",
      tone: dash && dash.currentStreak > 0 ? "mint" : undefined,
    },
  ];

  return (
    <div className={`app-frame${overdueTask ? " has-overdue" : ""}`}>
      <a className="skip-link" href="#main-content">
        Skip to tasks
      </a>
      <HauntedOverlay task={overdueTask} />

      <header className="site-header">
        <a className="brand" href="#top" aria-label="DeadLine home">
          <span className="brand-mark" aria-hidden="true">
            <Ghost stage="whispering" />
          </span>
          <span>
            <strong>DeadLine</strong>
            <small>Meet the ghost before the deadline.</small>
          </span>
        </a>
      </header>

      <main id="main-content">
        <section className="hero" id="top" aria-labelledby="page-title">
          <div>
            <p className="eyebrow">Deadline tracker for students</p>
            <h1 id="page-title">See pressure before it becomes panic.</h1>
            <p className="hero-copy">
              Every task carries a ghost. The closer its deadline gets, the
              harder it is to ignore.
            </p>
          </div>
        </section>

        <section className="dashboard" aria-label="Dashboard">
          <dl className="dashboard__stats">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className={`dashboard__stat${stat.tone ? ` dashboard__stat--${stat.tone}` : ""}`}
              >
                <dt>{stat.label}</dt>
                <dd>{stat.value}</dd>
                <p>{stat.hint}</p>
              </div>
            ))}
          </dl>
          <div className="dashboard__footer">
            <p>
              <span>Nearest active deadline</span>
              <strong>
                {!isReady || now === null
                  ? "Waking the clock"
                  : nearestCountdown
                    ? `${nearestCountdown.isOverdue ? "Overdue " : ""}${nearestCountdown.clockLabel}`
                    : "The room is quiet"}
              </strong>
            </p>
            <p>
              <span>Earned XP</span>
              <strong>{isReady ? totalXp : "-"}</strong>
            </p>
          </div>
        </section>

        {storageError && (
          <div className="storage-error" role="alert">
            {storageError}
          </div>
        )}

        <div className="workspace-grid">
          <aside className="form-panel" aria-label="Add a task">
            <TaskForm onAdd={handleAdd} disabled={!isReady} />
          </aside>

          <section className="task-section" aria-labelledby="bound-tasks-title">
            <div className="section-heading">
              <div>
                <p className="eyebrow">The ledger</p>
                <h2 id="bound-tasks-title" tabIndex={-1}>
                  Bound tasks
                </h2>
              </div>
              <span>
                {ready && visibleTasks.length !== tasks.length
                  ? `${visibleTasks.length} of ${tasks.length}`
                  : `${tasks.length} total`}
              </span>
            </div>

            {ready && tasks.length > 0 && (
              <div className="task-controls">
                <div className="search-field">
                  <label htmlFor="task-search">Search titles</label>
                  <input
                    id="task-search"
                    type="search"
                    value={query}
                    placeholder="Search by title"
                    autoComplete="off"
                    onChange={(event) => setQuery(event.target.value)}
                  />
                </div>
                <div className="filter-group" role="group" aria-label="Filter tasks">
                  {FILTERS.map((key) => (
                    <button
                      key={key}
                      type="button"
                      className="filter-chip"
                      aria-pressed={filter === key}
                      onClick={() => setFilter(key)}
                    >
                      {FILTER_LABELS[key]}
                      <span>{filterCounts?.[key] ?? 0}</span>
                    </button>
                  ))}
                </div>
                <div className="week" role="group" aria-label="Next 7 days">
                  <ul className="week__days">
                    {weekDays.map((day) => (
                      <li key={day.key}>
                        <button
                          type="button"
                          className={`week-day week-day--${day.urgency}${day.isToday ? " week-day--today" : ""}`}
                          aria-pressed={selectedDay === day.key}
                          aria-label={`${day.fullLabel}, ${
                            day.count === 0
                              ? "no deadlines"
                              : `${day.count} ${day.count === 1 ? "task" : "tasks"} due${
                                  day.urgency === "overdue"
                                    ? ", overdue"
                                    : day.urgency === "done"
                                      ? ", all exorcised"
                                      : ""
                                }`
                          }`}
                          onClick={() => toggleDay(day.key)}
                        >
                          <span className="week-day__name">{day.weekday}</span>
                          <span className="week-day__date">{day.dateLabel}</span>
                          <span className="week-day__marker" aria-hidden="true" />
                          <span className="week-day__count" aria-hidden="true">
                            {day.count}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>
                  <div className="week__meta">
                    {earlierCount > 0 && (
                      <button
                        type="button"
                        className="earlier-button"
                        onClick={showEarlier}
                      >
                        Earlier
                        <span>{earlierCount} overdue</span>
                      </button>
                    )}
                    {selectedDay && selectedDayLabel && (
                      <button
                        type="button"
                        className="day-chip"
                        onClick={() => setSelectedDay(null)}
                        aria-label={`Remove day filter, ${selectedDayLabel}`}
                      >
                        {selectedDayLabel}
                        <svg aria-hidden="true" viewBox="0 0 24 24">
                          <path d="m6 6 12 12M18 6 6 18" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>
                <p className="sr-only" aria-live="polite">
                  {visibleTasks.length} of {tasks.length} tasks shown.
                </p>
              </div>
            )}

            {!isReady || now === null ? (
              <div className="empty-state" aria-busy="true">
                <Ghost stage="dormant" />
                <h3>Waking the deadline clock</h3>
                <p>Your saved tasks are being restored on this device.</p>
              </div>
            ) : tasks.length === 0 ? (
              <div className="empty-state">
                <Ghost stage="dormant" />
                <h3>No ghosts have been summoned</h3>
                <p>
                  Bind your first task and its ghost will track the time with
                  you.
                </p>
                <button
                  className="text-button"
                  type="button"
                  onClick={() => document.getElementById("task-title")?.focus()}
                >
                  Add the first task
                </button>
              </div>
            ) : visibleTasks.length === 0 ? (
              <div className="empty-state">
                <Ghost stage="dormant" />
                <h3>No tasks match</h3>
                <p>
                  {filter === "all" && !selectedDay
                    ? `No task titles match "${query.trim()}".`
                    : `Nothing fits ${
                        filter === "all"
                          ? "the current filters"
                          : FILTER_LABELS[filter].toLowerCase()
                      }${selectedDayLabel ? ` on ${selectedDayLabel}` : ""}${
                        query.trim() ? ` with "${query.trim()}"` : ""
                      }.`}{" "}
                  Clear the filters to see every task.
                </p>
                <button
                  className="text-button"
                  type="button"
                  onClick={resetFilters}
                >
                  Reset filters
                </button>
              </div>
            ) : (
              // Decision: completed cards stay in this list (sorted after active
              // ones, reachable via the Exorcised filter). The Graveyard below is
              // a separate, read-only record and is not affected by filters.
              <div className="task-list">
                {visibleTasks.map((task) => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    now={currentTime}
                    isExorcising={exorcisingIds.has(task.id)}
                    isEditing={editingId === task.id}
                    onExorcise={handleExorcise}
                    onEdit={setEditingId}
                    onCancelEdit={() => setEditingId(null)}
                    onSave={handleSave}
                    onDelete={handleDelete}
                  />
                ))}
              </div>
            )}
          </section>
        </div>

        {ready && <Graveyard entries={getGraveyardEntries(tasks)} />}

        <section className="settings" aria-labelledby="settings-title">
          <div className="settings__heading">
            <p className="eyebrow">Settings</p>
            <h2 id="settings-title">Atmosphere, alerts and backup</h2>
          </div>
          <div className="settings__grid">
            <HauntControls
              settings={haunt.settings}
              osReduced={haunt.osReduced}
              soundEnabled={soundEnabled}
              disabled={!haunt.isReady || !soundReady}
              onIntensity={(intensity) =>
                haunt.setSettings((current) => ({ ...current, intensity }))
              }
              onReduceMotion={(reduceMotion) =>
                haunt.setSettings((current) => ({ ...current, reduceMotion }))
              }
              onSound={setSoundEnabled}
            />

            <RemindersPanel status={reminders.status} onEnable={reminders.enable} />

            <DataTransfer
              tasks={tasks}
              disabled={!ready}
              onApply={(next) => {
                setTasks(next);
                setSelectedDay(null);
              }}
            />
          </div>
        </section>
      </main>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </div>
  );
}
