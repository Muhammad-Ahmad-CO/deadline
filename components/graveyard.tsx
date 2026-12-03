"use client";

// Entrance adapted from Magic UI "Blur Fade" (MIT License, Copyright (c) Magic UI),
// https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/blur-fade.tsx
// Changed: no filter blur (not compositor-only); opacity plus a small rise, played once
// when the Graveyard scrolls into view, using m.* under the existing LazyMotion.

import { m, useInView } from "framer-motion";
import { useRef } from "react";
import { FlaskConical } from "lucide-react";

import { useAmbientMotion } from "@/components/motion-provider";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatFinishedDate, type GraveEntry } from "@/lib/graveyard";
import { cn } from "@/lib/utils";

interface GraveyardProps {
  entries: GraveEntry[];
  sampleIds?: ReadonlySet<string>;
  onRemoveSample?: (id: string) => void;
}

function GraveMarker({ className }: { className?: string }) {
  return (
    <svg aria-hidden="true" className={className} viewBox="0 0 48 56">
      <ellipse cx="24" cy="51" rx="19" ry="3" fill="rgb(0 0 0 / 55%)" />
      <path
        d="M9 50V22C9 11 15.5 5 24 5s15 6 15 17v28Z"
        fill="rgb(183 156 255 / 14%)"
        stroke="var(--violet)"
        strokeLinejoin="round"
        strokeWidth="1.6"
      />
      <path
        d="M24 15v16M17.5 21h13"
        fill="none"
        stroke="var(--mint)"
        strokeLinecap="round"
        strokeWidth="2"
      />
      <path
        d="M5 50q4-5 8 0m22 0q4-5 8 0"
        fill="none"
        stroke="var(--mint)"
        strokeLinecap="round"
        strokeWidth="1.5"
        opacity="0.6"
      />
    </svg>
  );
}

export function Graveyard({ entries, sampleIds, onRemoveSample }: GraveyardProps) {
  const { reduced } = useAmbientMotion();
  const enterRef = useRef<HTMLDivElement>(null);
  const entered = useInView(enterRef, { once: true, margin: "0px 0px -60px 0px" });

  return (
    <m.div
      ref={enterRef}
      initial={{ opacity: 0, y: reduced ? 0 : 14 }}
      animate={entered ? { opacity: 1, y: 0 } : undefined}
      transition={{ duration: reduced ? 0 : 0.45, ease: "easeOut" }}
    >
    <Card
      role="region"
      aria-labelledby="graveyard-title"
      className="mt-4 min-w-0 gap-0 border-violet/16 bg-card/80 p-4 md:mt-5 md:p-5"
    >
      <>
        <div className="section-heading">
          <div>
            <p className="eyebrow">Laid to rest</p>
            <h2 id="graveyard-title">Graveyard</h2>
          </div>
          <span>
            {entries.length} {entries.length === 1 ? "ghost" : "ghosts"} at rest
          </span>
        </div>

        {entries.length === 0 ? (
          <div className="grid justify-items-center px-4 py-10 text-center">
            <GraveMarker className="mb-3 h-auto w-16" />
            <h3 className="mb-2 text-xl">Nothing is buried yet</h3>
            <p className="m-0 max-w-md text-sm text-bone-48">
              When you exorcise a task, it rests here with the date you finished
              it, whether it was on time or late, and the XP it earned. Finish a
              task above to lay its ghost to rest.
            </p>
          </div>
        ) : (
          <ol className="m-0 grid list-none gap-2.5 p-0 pt-4 min-[1180px]:grid-cols-2">
            {entries.map(({ task, completedAt, onTime }, index) => {
              const isSample = sampleIds?.has(task.id);
              return (
                <m.li
                  key={task.id}
                  initial={{ opacity: 0, y: reduced ? 0 : 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{
                    duration: reduced ? 0 : 0.28,
                    delay: reduced ? 0 : Math.min(index, 6) * 0.05,
                  }}
                  className="grid min-w-0 grid-cols-[2.25rem_minmax(0,1fr)] items-center gap-x-3.5 gap-y-1.5 rounded-lg border border-bone-48/15 bg-background/50 p-3 transition-colors hover:border-violet/35 min-[560px]:grid-cols-[2.25rem_minmax(0,1fr)_auto]"
                >
                  <GraveMarker className="h-auto w-9" />
                  <div className="min-w-0">
                    <h3 className="m-0 break-words text-base leading-snug text-bone">
                      {task.title}
                      {isSample && (
                        <Badge variant="outline" className="ml-2 align-middle">
                          <FlaskConical aria-hidden="true" />
                          Sample
                        </Badge>
                      )}
                    </h3>
                    <p className="m-0 mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-bone-48">
                      <span className="text-violet">{task.subject}</span>
                      <time dateTime={completedAt}>
                        Finished {formatFinishedDate(completedAt)}
                      </time>
                    </p>
                  </div>
                  <div className="col-span-full flex min-w-0 flex-wrap items-center gap-x-2.5 gap-y-1.5 pl-[3.1rem] min-[560px]:col-auto min-[560px]:flex-col min-[560px]:items-end min-[560px]:gap-1.5 min-[560px]:pl-0">
                    <Badge
                      variant="outline"
                      className={cn(
                        "uppercase tracking-wider",
                        onTime
                          ? "border-mint/40 bg-mint-18 text-mint"
                          : "border-violet/40 bg-violet-18 text-violet",
                      )}
                    >
                      {onTime ? "On time" : "Late"}
                    </Badge>
                    <strong className="text-sm tabular-nums text-bone-72">
                      +{task.xpAwarded} XP
                    </strong>
                    {isSample && onRemoveSample && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-danger/40 text-danger hover:bg-danger-18"
                        onClick={() => onRemoveSample(task.id)}
                        aria-label={`Remove sample ${task.title}`}
                      >
                        Remove sample
                      </Button>
                    )}
                  </div>
                </m.li>
              );
            })}
          </ol>
        )}
      </>
    </Card>
    </m.div>
  );
}
