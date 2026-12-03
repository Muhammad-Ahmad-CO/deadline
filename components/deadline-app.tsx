"use client";

import { lazy, Suspense, useEffect, useMemo, useRef, useState } from "react";

import { Dashboard } from "@/components/dashboard";
import { Ghost } from "@/components/ghost";
import { Graveyard } from "@/components/graveyard";
import { HauntedOverlay } from "@/components/haunted-overlay";
import { HeaderSound } from "@/components/header-sound";
import { Hero } from "@/components/hero";
import { Reveal } from "@/components/reveal";
import { TaskCard } from "@/components/task-card";
import { TaskControls } from "@/components/task-controls";
import { TaskList } from "@/components/task-list";
import { TaskForm } from "@/components/task-form";
import { useDeadlineClock } from "@/hooks/use-deadline-clock";
import { useReminders } from "@/hooks/use-reminders";
import { usePersistedTasks } from "@/hooks/use-persisted-tasks";
import { useHauntSettings } from "@/hooks/use-haunt-settings";
import { useGhostSfx } from "@/hooks/use-ghost-sfx";
import { useSoundPreference } from "@/hooks/use-sound-preference";
import { getGhostStage, getXpAward } from "@/lib/deadlines";
import {
  FILTER_LABELS,
  getFilterCounts,
  getVisibleTasks,
  type TaskFilter,
} from "@/lib/filters";
import { isMotionReduced } from "@/lib/haunt";
import { getHeroState } from "@/lib/hero";
import { getGraveyardEntries } from "@/lib/graveyard";
import { countEarlierOverdue, getWeekDays } from "@/lib/week";
import { createTaskId } from "@/lib/ids";
import { applyTaskEdit } from "@/lib/task-edit";
import { playExorcismSound } from "@/lib/sound";
import type { Task, TaskDraft } from "@/types/task";

// Below the fold and client-only: its own chunk keeps first-load JS lean.
const SettingsPanel = lazy(() =>
  import("@/components/settings-panel").then((module) => ({
    default: module.SettingsPanel,
  })),
);

function SettingsPlaceholder() {
  // Reserves the panel's height so nothing jumps when its chunk arrives.
  return (
    <div className="mt-8 min-h-[56rem] lg:min-h-[30rem]" aria-hidden="true" />
  );
}

const NAV_LINKS = [
  { href: "#dashboard", label: "Dashboard" },
  { href: "#tasks", label: "Tasks" },
  { href: "#graveyard", label: "Graveyard" },
  { href: "#settings", label: "Settings" },
];

/** Scrolls the add form into view (smooth unless motion is reduced) and focuses the title. */
const goToForm = () => {
  const title = document.getElementById("task-title");
  if (!title) {
    return;
  }
  title.scrollIntoView({ block: "center" });
  title.focus({ preventScroll: true });
};

export function DeadlineApp() {
  const {
    tasks,
    setTasks,
    isReady,
    storageError,
    sampleIds,
    removeSampleTask,
    clearSamples,
    restoreSamples,
    releaseSample,
  } = usePersistedTasks();
  const {
    soundEnabled,
    setSoundEnabled,
    isReady: soundReady,
  } = useSoundPreference();
  const haunt = useHauntSettings();
  const now = useDeadlineClock();
  const sfx = useGhostSfx({
    tasks,
    now,
    ready: isReady,
    enabled: soundEnabled,
    setEnabled: setSoundEnabled,
    intensity: haunt.settings.intensity,
    reduced: isMotionReduced(haunt.settings, haunt.osReduced),
  });
  // Samples never notify: an overdue sample would fire on the first load.
  const reminderTasks = useMemo(
    () => tasks.filter((task) => !sampleIds.has(task.id)),
    [tasks, sampleIds],
  );
  const reminders = useReminders(reminderTasks, now, isReady);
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
    // Decision: an edited sample is the user's own task now, so it stops being
    // a sample (no badge, counts for reminders, no one-tap removal).
    releaseSample(taskId);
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

  const focusTaskHeading = () =>
    document.getElementById("bound-tasks-title")?.focus();

  const handleRemoveSample = (taskId: string) => {
    const task = tasks.find((candidate) => candidate.id === taskId);
    if (!task) {
      return;
    }
    removeSampleTask(taskId);
    setEditingId((current) => (current === taskId ? null : current));
    setAnnouncement(`Sample task ${task.title} was removed.`);
    focusTaskHeading();
  };

  const handleClearSamples = () => {
    clearSamples();
    setEditingId(null);
    setAnnouncement("All sample tasks were removed.");
    focusTaskHeading();
  };

  const handleRestoreSamples = () => {
    restoreSamples();
    setAnnouncement("Sample tasks were restored.");
    focusTaskHeading();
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
    }, 1200);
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
  const heroState = getHeroState(isReady ? tasks : [], now);
  const ready = isReady && now !== null;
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
  return (
    <div className={`app-frame${overdueTask ? " has-overdue" : ""}`}>
      <a className="skip-link" href="#main-content">
        Skip to tasks
      </a>
      <HauntedOverlay task={overdueTask} />

      <header className="site-header">
        <a
          className="inline-flex min-w-0 items-center gap-2.5 rounded-md text-foreground no-underline"
          href="#top"
          aria-label="DeadLine home"
        >
          <span
            className="grid h-10 w-9 flex-none place-items-center [&_.ghost]:w-full"
            aria-hidden="true"
          >
            <Ghost stage="whispering" />
          </span>
          <span className="grid min-w-0">
            <strong className="font-heading text-2xl leading-none">
              DeadLine
            </strong>
            <small className="mt-1 hidden text-xs text-bone-48 min-[480px]:block">
              Meet the ghost before the deadline.
            </small>
          </span>
        </a>
        <HeaderSound
          soundEnabled={soundEnabled}
          disabled={!soundReady}
          onPreview={() => void sfx.preview()}
          onMute={() => void sfx.setSound(false)}
        />
        <nav
          aria-label="Sections"
          className="flex w-full flex-wrap justify-between sm:w-auto sm:justify-end sm:gap-1"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex min-h-11 items-center rounded-md px-2 text-sm font-medium text-bone-72 no-underline outline-none transition-[color,background-color,transform] hover:bg-accent hover:text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/60 active:scale-[.97] sm:px-3"
            >
              {link.label}
            </a>
          ))}
        </nav>
      </header>

      <main id="main-content">
        <Hero state={heroState} />

        <Reveal id="dashboard" className="scroll-mt-4">
          <Dashboard
            tasks={tasks}
            now={now}
            isReady={isReady}
            hasSamples={sampleIds.size > 0}
            onAdd={goToForm}
            onRestoreSamples={handleRestoreSamples}
          />
        </Reveal>

        {storageError && (
          <div className="storage-error" role="alert">
            {storageError}
          </div>
        )}

        <Reveal id="tasks" className="scroll-mt-4">
          <div className="workspace-grid">
            <aside className="form-panel" aria-label="Add a task">
              <TaskForm onAdd={handleAdd} disabled={!isReady} />
            </aside>

            <section
              className="task-section"
              aria-labelledby="bound-tasks-title"
            >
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

              {ready && sampleIds.size > 0 && (
                <p className="sample-notice">
                  Sample tasks are loaded.{" "}
                  <button
                    className="text-button"
                    type="button"
                    onClick={handleClearSamples}
                  >
                    Clear all samples
                  </button>
                </p>
              )}

              {ready && tasks.length > 0 && (
                <TaskControls
                  query={query}
                  onQuery={setQuery}
                  filter={filter}
                  onFilter={setFilter}
                  counts={filterCounts}
                  weekDays={weekDays}
                  selectedDay={selectedDay}
                  selectedDayLabel={selectedDayLabel}
                  onToggleDay={toggleDay}
                  onClearDay={() => setSelectedDay(null)}
                  earlierCount={earlierCount}
                  onEarlier={showEarlier}
                  visibleCount={visibleTasks.length}
                  totalCount={tasks.length}
                />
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
                  <h3>No ghosts yet</h3>
                  <p>Add a deadline and it will start to stir.</p>
                  <button
                    className="text-button"
                    type="button"
                    onClick={goToForm}
                  >
                    Add a deadline
                  </button>
                  <button
                    className="text-button"
                    type="button"
                    onClick={handleRestoreSamples}
                  >
                    Restore sample tasks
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
                <TaskList tasks={visibleTasks}>
                  {(task) => (
                    <TaskCard
                      task={task}
                      now={currentTime}
                      isExorcising={exorcisingIds.has(task.id)}
                      isEditing={editingId === task.id}
                      isSample={sampleIds.has(task.id)}
                      onRemoveSample={handleRemoveSample}
                      onExorcise={handleExorcise}
                      onEdit={setEditingId}
                      onCancelEdit={() => setEditingId(null)}
                      onSave={handleSave}
                      onDelete={handleDelete}
                    />
                  )}
                </TaskList>
              )}
            </section>
          </div>
        </Reveal>

        <Reveal id="graveyard" className="scroll-mt-4">
          {ready && (
            <Graveyard
              entries={getGraveyardEntries(tasks)}
              sampleIds={sampleIds}
              onRemoveSample={handleRemoveSample}
            />
          )}
        </Reveal>

        <Reveal id="settings" className="scroll-mt-4">
          {ready ? (
            <Suspense fallback={<SettingsPlaceholder />}>
              <SettingsPanel
                haunt={{
                  settings: haunt.settings,
                  osReduced: haunt.osReduced,
                  soundEnabled,
                  disabled: !haunt.isReady || !soundReady,
                  onIntensity: (intensity) =>
                    haunt.setSettings((current) => ({ ...current, intensity })),
                  onReduceMotion: (reduceMotion) =>
                    haunt.setSettings((current) => ({
                      ...current,
                      reduceMotion,
                    })),
                  onSound: (value) => void sfx.setSound(value),
                  onPreview: () => void sfx.preview(),
                }}
                reminders={{
                  status: reminders.status,
                  onEnable: reminders.enable,
                }}
                data={{
                  tasks,
                  disabled: !ready,
                  onApply: (next) => {
                    setTasks(next);
                    setSelectedDay(null);
                  },
                }}
              />
            </Suspense>
          ) : (
            <SettingsPlaceholder />
          )}
        </Reveal>
      </main>

      <p className="sr-only" aria-live="polite" aria-atomic="true">
        {announcement}
      </p>
    </div>
  );
}
