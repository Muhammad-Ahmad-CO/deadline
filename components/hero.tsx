import { Plus } from "lucide-react";

import { Ghost } from "@/components/ghost";
import { SparkleText } from "@/components/sparkle-text";
import { StageStrip } from "@/components/stage-strip";
import { Button } from "@/components/ui/button";
// Hero rays adapted from Magic UI "Light Rays" (MIT License, Copyright (c) Magic UI),
// https://github.com/magicuidesign/magicui/blob/main/apps/www/registry/magicui/light-rays.tsx
// Changed: three fixed soft mint/violet beams that sway by CSS rotate (transform only)
// instead of random motion-driven rays; static for Reduce Motion and haunt Off.
import type { HeroState } from "@/lib/hero";

export function Hero({ state }: { state: HeroState }) {
  return (
    <section
      id="top"
      aria-labelledby="page-title"
      className="grid items-center gap-5 py-5 md:grid-cols-[minmax(0,1fr)_auto] md:gap-10 md:py-10"
    >
      <div className="relative isolate flex flex-col items-center md:order-2">
        <span className="hero-rays" aria-hidden="true">
          <span className="hero-ray hero-ray--a" />
          <span className="hero-ray hero-ray--b" />
          <span className="hero-ray hero-ray--c" />
        </span>
        <div className="hero-ghost-wrap pointer-events-none relative -m-8 box-content md:m-0 flex w-[min(46vw,12.5rem,33vh)] justify-center overflow-clip p-8 md:w-[17rem] lg:w-[19rem]">
          <span className="hero-glow" aria-hidden="true" />
          <Ghost stage={state.stage} variant="hero" className="relative w-full" />
        </div>
        <p
          className="mt-2 max-w-[18rem] break-words text-center text-sm text-muted-foreground"
          aria-live="polite"
        >
          <span className="sr-only">Nearest deadline: </span>
          {state.caption}
        </p>
      </div>

      <div className="min-w-0 md:order-1">
        <p className="mb-2 text-xs font-extrabold uppercase tracking-[0.16em] text-primary">
          Deadline tracker for students
        </p>
        <h1
          id="page-title"
          className="mb-3 max-w-[18ch] text-[clamp(2rem,6vw,3rem)] leading-[1.08]"
        >
          See pressure before it becomes <SparkleText>panic</SparkleText>.
        </h1>
        <p className="mb-4 max-w-[34rem] text-base text-muted-foreground">
          Every task carries a ghost. The closer its deadline, the harder it is
          to ignore.
        </p>
        <Button
          type="button"
          size="lg"
          onClick={() => {
            const title = document.getElementById("task-title");
            title?.scrollIntoView({ block: "center" });
            title?.focus();
          }}
        >
          <Plus aria-hidden="true" />
          Add a deadline
        </Button>
        <div className="mt-5">
          <StageStrip active={state.stage} />
        </div>
      </div>
    </section>
  );
}
