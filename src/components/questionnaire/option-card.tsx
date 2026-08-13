"use client";

import { useCallback, type KeyboardEvent } from "react";
import { cn } from "@/lib/utils";

export function OptionCard({
  label,
  selected,
  onToggle,
  multi,
}: {
  label: string;
  selected: boolean;
  onToggle: () => void;
  multi?: boolean;
}) {
  return (
    <button
      type="button"
      role={multi ? "checkbox" : "radio"}
      aria-checked={selected}
      onClick={onToggle}
      className={cn(
        "flex min-h-[72px] items-center justify-between gap-3 rounded-[var(--bk-radius-tile)] px-5 py-4 text-left text-[15px] font-semibold transition-[filter,background-color,color] outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--bk-ink)]",
        selected
          ? "bg-[var(--bk-ink)] text-white"
          : "bg-[var(--bk-tile)] text-[var(--bk-ink)]"
      )}
    >
      <span>{label}</span>
      <span
        className={cn(
          "flex size-6 shrink-0 items-center justify-center rounded-full text-[12px]",
          selected
            ? "bg-white text-[var(--bk-ink)]"
            : "bg-white text-[var(--bk-ink-3)]"
        )}
        aria-hidden
      >
        {selected ? "✓" : ""}
      </span>
    </button>
  );
}

export function TagOption({
  label,
  selected,
  onToggle,
}: {
  label: string;
  selected: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onToggle}
      className={cn(
        "inline-flex h-11 items-center rounded-[var(--bk-radius-pill)] px-5 text-[14px] font-semibold transition-colors outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--bk-ink)]",
        selected
          ? "bg-[var(--bk-ink)] text-white"
          : "bg-[var(--bk-tile)] text-[var(--bk-ink)]"
      )}
    >
      {label}
    </button>
  );
}

export function OptionGroup({
  legend,
  hint,
  error,
  optional,
  multi,
  fieldId,
  columns = 2,
  children,
}: {
  legend: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  multi?: boolean;
  fieldId: string;
  columns?: 1 | 2 | 3;
  children: React.ReactNode;
}) {
  const errorId = `${fieldId}-error`;
  const hintId = `${fieldId}-hint`;
  const labelId = `${fieldId}-legend`;

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (multi) return;
      if (event.key !== "ArrowDown" && event.key !== "ArrowRight" && event.key !== "ArrowUp" && event.key !== "ArrowLeft") {
        return;
      }
      const buttons = Array.from(
        event.currentTarget.querySelectorAll<HTMLButtonElement>('[role="radio"]')
      );
      if (!buttons.length) return;
      const current = buttons.indexOf(document.activeElement as HTMLButtonElement);
      const delta =
        event.key === "ArrowDown" || event.key === "ArrowRight" ? 1 : -1;
      const next =
        buttons[(current + delta + buttons.length) % buttons.length];
      next?.focus();
      event.preventDefault();
    },
    [multi]
  );

  return (
    <div className="flex flex-col gap-2" data-field={fieldId}>
      <div className="flex items-baseline justify-between gap-3">
        <p
          id={labelId}
          className="text-sm font-semibold text-[var(--bk-ink)]"
        >
          {legend}
          {!optional ? (
            <span className="ml-1 text-destructive" aria-hidden>
              *
            </span>
          ) : null}
          {!optional ? <span className="sr-only"> (required)</span> : null}
        </p>
        {optional ? <span className="bk-meta">Optional</span> : null}
      </div>
      {hint ? (
        <p id={hintId} className="bk-support">
          {hint}
        </p>
      ) : null}
      <div
        role={multi ? "group" : "radiogroup"}
        aria-labelledby={labelId}
        aria-describedby={[hint ? hintId : null, error ? errorId : null]
          .filter(Boolean)
          .join(" ") || undefined}
        aria-required={optional ? undefined : true}
        aria-invalid={error ? true : undefined}
        onKeyDown={onKeyDown}
        className={cn(
          "grid gap-3",
          columns === 1 && "grid-cols-1",
          columns === 2 && "sm:grid-cols-2",
          columns === 3 && "sm:grid-cols-3"
        )}
      >
        {children}
      </div>
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
