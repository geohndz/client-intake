"use client";

import { Children, cloneElement, isValidElement } from "react";
import { cn } from "@/lib/utils";

export function Field({
  label,
  htmlFor,
  hint,
  error,
  optional,
  quiet,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  hint?: string;
  error?: string;
  optional?: boolean;
  quiet?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const errorId = htmlFor ? `${htmlFor}-error` : undefined;
  const hintId = htmlFor ? `${htmlFor}-hint` : undefined;
  const describedBy = [hint ? hintId : null, error ? errorId : null]
    .filter(Boolean)
    .join(" ");

  const enhanced = Children.map(children, (child) => {
    if (!isValidElement(child) || !htmlFor) return child;
    const props = child.props as { id?: string };
    return cloneElement(child as React.ReactElement<Record<string, unknown>>, {
      id: props.id ?? htmlFor,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": describedBy || undefined,
      "aria-required": optional ? undefined : true,
    });
  });

  return (
    <div
      className={cn("flex flex-col gap-2", className)}
      data-field={htmlFor}
    >
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={htmlFor}
          className={cn(
            "font-semibold text-[var(--bk-ink)]",
            quiet ? "text-[13px] text-[var(--bk-ink-2)]" : "text-sm"
          )}
        >
          {label}
          {!optional ? (
            <span className="ml-1 text-destructive" aria-hidden>
              *
            </span>
          ) : null}
          {!optional ? <span className="sr-only"> (required)</span> : null}
        </label>
        {optional ? <span className="bk-meta">Optional</span> : null}
      </div>
      {hint ? (
        <p id={hintId} className="bk-support">
          {hint}
        </p>
      ) : null}
      {enhanced}
      {error ? (
        <p id={errorId} role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </div>
  );
}
