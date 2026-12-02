import * as React from "react";

import { cn } from "@/lib/utils";

/** shadcn Label as a plain label element (the Radix primitive adds first-load JS). */
function Label({ className, ...props }: React.ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn("flex items-center gap-2 text-sm font-medium leading-none select-none peer-disabled:opacity-50", className)}
      {...props}
    />
  );
}

export { Label };
