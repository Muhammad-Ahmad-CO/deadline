"use client";

import * as React from "react";

import { cn } from "@/lib/utils";

type SwitchProps = Omit<React.ComponentProps<"button">, "onChange" | "role"> & {
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
};

/**
 * shadcn Switch look with a plain button (role="switch", aria-checked) instead
 * of the Radix primitive, which costs several KB of first-load JS.
 */
function Switch({ className, checked, onCheckedChange, onClick, ...props }: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      data-slot="switch"
      data-state={checked ? "checked" : "unchecked"}
      className={cn(
        "peer inline-flex h-6 w-11 shrink-0 items-center rounded-full border border-transparent bg-border outline-none transition-colors hover:brightness-125 focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary",
        className,
      )}
      onClick={(event) => {
        onClick?.(event);
        if (!event.defaultPrevented) {
          onCheckedChange(!checked);
        }
      }}
      {...props}
    >
      <span
        aria-hidden="true"
        data-slot="switch-thumb"
        className="pointer-events-none block size-5 rounded-full bg-foreground transition-transform data-[state=checked]:translate-x-[1.35rem] data-[state=checked]:bg-primary-foreground data-[state=unchecked]:translate-x-0.5"
        data-state={checked ? "checked" : "unchecked"}
      />
    </button>
  );
}

export { Switch };
