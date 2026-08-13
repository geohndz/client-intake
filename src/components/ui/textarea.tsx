import * as React from "react";

import { cn } from "@/lib/utils";

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={cn(
        "min-h-[140px] w-full resize-y rounded-[14px] border-0 bg-[var(--bk-tile)] px-5 py-4 text-base font-medium text-[var(--bk-ink)] shadow-none transition-[box-shadow,filter] outline-none placeholder:font-normal placeholder:text-[var(--bk-ink-3)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--bk-ink)] disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50",
        className
      )}
      {...props}
    />
  );
}

export { Textarea };
