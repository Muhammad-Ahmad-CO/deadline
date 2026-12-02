"use client";

import { AnimatePresence, m } from "framer-motion";
import { useEffect, useState, type ReactNode } from "react";

import { useAmbientMotion } from "@/components/motion-provider";
import type { Task } from "@/types/task";

interface TaskListProps {
  tasks: Task[];
  children: (task: Task) => ReactNode;
}

const STAGGER_SECONDS = 0.06;
const MAX_STAGGERED = 6;
const STAGGER_WINDOW_MS = 900;

/**
 * Animated task list. Enter and exit use opacity and a short y translation
 * only (no layout animation, so sorting simply re-renders in the new order).
 * Cards stagger in on first render; cards added later enter without delay.
 */
export function TaskList({ tasks, children }: TaskListProps) {
  const { reduced } = useAmbientMotion();
  const [staggering, setStaggering] = useState(true);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setStaggering(false),
      STAGGER_WINDOW_MS,
    );
    return () => window.clearTimeout(timer);
  }, []);

  const offset = reduced ? 0 : 12;

  return (
    <ul className="task-list">
      <AnimatePresence initial>
        {tasks.map((task, index) => (
          <m.li
            key={task.id}
            className="task-list__item"
            initial={{ opacity: 0, y: offset }}
            animate={{
              opacity: 1,
              y: 0,
              transition: {
                duration: reduced ? 0.15 : 0.32,
                ease: "easeOut",
                delay: staggering
                  ? Math.min(index, MAX_STAGGERED) * STAGGER_SECONDS
                  : 0,
              },
            }}
            exit={{
              opacity: 0,
              y: reduced ? 0 : -8,
              transition: { duration: reduced ? 0.12 : 0.2, ease: "easeIn" },
            }}
          >
            {children(task)}
          </m.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}
