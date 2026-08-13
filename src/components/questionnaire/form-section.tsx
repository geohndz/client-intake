"use client";

import { cn } from "@/lib/utils";

export function FormSection({
  title,
  description,
  quiet,
  children,
}: {
  title: string;
  description?: string;
  quiet?: boolean;
  children: React.ReactNode;
}) {
  return (
    <section
      className={cn(
        "flex flex-col gap-8",
        quiet && "rounded-[22px] bg-[var(--bk-tile)]/60 px-5 py-7"
      )}
    >
      <div className="flex flex-col gap-1.5">
        <h2
          className={cn(
            quiet
              ? "text-[13px] font-semibold uppercase tracking-[0.08em] text-[var(--bk-ink-3)]"
              : "bk-section-title"
          )}
        >
          {title}
        </h2>
        {description ? (
          <p className="bk-support max-w-xl">{description}</p>
        ) : null}
      </div>
      <div className="flex flex-col gap-8">{children}</div>
    </section>
  );
}
