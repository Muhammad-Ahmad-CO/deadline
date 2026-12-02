"use client";

import { Flame, ListTodo, Sparkles, TriangleAlert, Zap } from "lucide-react";
import { useMemo } from "react";

import { CountUp } from "@/components/count-up";
import { Ghost } from "@/components/ghost";
import { NearestCard } from "@/components/nearest-card";
import { ProgressRing } from "@/components/progress-ring";
import { Button } from "@/components/ui/button";
import { getDashboardView } from "@/lib/dashboard";
import type { Task } from "@/types/task";

interface DashboardProps {
  tasks: Task[];
  /** Shared clock value. Null while the clock is waking. */
  now: number | null;
  isReady: boolean;
  hasSamples: boolean;
  onAdd: () => void;
  onRestoreSamples: () => void;
}

const PANEL =
  "relative min-w-0 overflow-hidden rounded-xl border border-border bg-card p-4 shadow-[0_14px_36px_rgb(0_0_0/45%),inset_0_1px_0_rgb(233_241_236/6%),inset_0_0_32px_rgb(124_255_178/4%)]";
const LABEL = "text-xs font-bold uppercase tracking-wider text-muted-foreground";

export function Dashboard({
  tasks,
  now,
  isReady,
  hasSamples,
  onAdd,
  onRestoreSamples,
}: DashboardProps) {
  const view = useMemo(
    () => (isReady && now !== null ? getDashboardView(tasks, now) : null),
    [tasks, now, isReady],
  );

  if (!view) {
    // Labelled placeholders reserve the grid's height until storage and the
    // clock are ready. Never an empty box: every panel names itself.
    const waiting = [
      "Nearest deadline",
      "On-time rate",
      "Streak",
    ];
    return (
      <section aria-label="Dashboard" aria-busy="true" className="mb-4">
        <div className="grid min-h-[22rem] grid-cols-1 gap-3 sm:grid-cols-2 lg:min-h-[17rem] lg:grid-cols-4">
          {waiting.map((label, index) => (
            <div
              key={label}
              className={`${PANEL} flex flex-col gap-2 ${index === 0 ? "sm:col-span-2" : ""}`}
            >
              <p className={LABEL}>{label}</p>
              <p className="font-heading text-2xl text-foreground">Waking the dead...</p>
            </div>
          ))}
        </div>
      </section>
    );
  }

  const { stats } = view;
  const tiles = [
    {
      label: "Total",
      value: stats.total,
      Icon: ListTodo,
      tone: "text-foreground",
      hint: "Active and finished",
    },
    {
      label: "Overdue",
      value: stats.overdue,
      Icon: TriangleAlert,
      tone: stats.overdue > 0 ? "text-destructive" : "text-foreground",
      hint: "Past their deadline",
    },
    {
      label: "Exorcised",
      value: stats.exorcised,
      Icon: Sparkles,
      tone: stats.exorcised > 0 ? "text-primary" : "text-foreground",
      hint: "Completed tasks",
    },
    {
      label: "Earned XP",
      value: view.totalXp,
      Icon: Zap,
      tone: view.totalXp > 0 ? "text-secondary" : "text-foreground",
      hint: hasSamples ? "Includes sample data" : "From exorcisms",
    },
  ];
  const streakOn = stats.currentStreak > 0;

  return (
    <section aria-label="Dashboard" className="mb-4">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {view.isEmpty ? (
          <div className={`${PANEL} sm:col-span-2 flex items-center gap-4`}>
            <Ghost stage="dormant" variant="hero" live={false} className="w-16 shrink-0" />
            <div className="min-w-0">
              <h2 className="font-heading text-xl text-foreground">No ghosts yet</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                Add a deadline and it will start to stir.
              </p>
              <div className="mt-3 flex flex-wrap gap-2">
                <Button size="sm" onClick={onAdd}>
                  Add a deadline
                </Button>
                <Button size="sm" variant="outline" onClick={onRestoreSamples}>
                  Restore sample tasks
                </Button>
              </div>
            </div>
          </div>
        ) : (
          <div className={`${PANEL} sm:col-span-2`}>
            <NearestCard card={view.nearest} onAdd={onAdd} />
          </div>
        )}

        <div className={`${PANEL} flex flex-col items-center justify-between gap-2 text-center`}>
          <p className={LABEL}>On-time rate</p>
          <ProgressRing rate={stats.onTimeRate} fraction={view.ringFraction} />
          <p className="text-xs text-muted-foreground">
            {stats.onTimeRate === null
              ? "Exorcise a task to start"
              : `${stats.onTimeCount} of ${stats.exorcised} on time`}
          </p>
        </div>

        <div className={`${PANEL} flex flex-col items-center justify-between gap-2 text-center`}>
          <p className={LABEL}>Streak</p>
          <div
            className={`flex items-center gap-2 ${streakOn ? "text-primary" : "text-muted-foreground"}`}
          >
            <Flame
              aria-hidden="true"
              className="size-9 sm:size-10"
              style={
                streakOn
                  ? { filter: "drop-shadow(0 0 6px rgb(124 255 178 / 60%))" }
                  : undefined
              }
              strokeWidth={streakOn ? 2.2 : 1.6}
            />
            <CountUp
              value={stats.currentStreak}
              className="font-heading text-5xl leading-none text-foreground"
            />
          </div>
          <p className="text-xs text-muted-foreground">{view.streakCaption}</p>
        </div>

        {!view.isEmpty &&
          tiles.map(({ label, value, Icon, tone, hint }) => (
            <div key={label} className={PANEL}>
              <div className="flex items-center justify-between gap-2">
                <p className={LABEL}>{label}</p>
                <Icon aria-hidden="true" className={`size-4 shrink-0 ${tone}`} />
              </div>
              <CountUp
                value={value}
                className={`mt-2 font-heading text-4xl leading-none ${tone}`}
              />
              <p className="mt-2 text-xs text-muted-foreground">{hint}</p>
            </div>
          ))}
      </div>
    </section>
  );
}
