"use client";

import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";

const ease = [0.22, 1, 0.36, 1] as const;

export function StepShell({
  title,
  description,
  children,
  onBack,
  onNext,
  nextLabel = "Continue",
  backLabel = "Back",
  showBack = true,
  pending,
  footerNote,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
  onBack?: () => void;
  onNext?: () => void;
  nextLabel?: string;
  backLabel?: string;
  showBack?: boolean;
  pending?: boolean;
  footerNote?: string;
}) {
  const reduceMotion = useReducedMotion();

  return (
    <motion.div
      key={title}
      initial={reduceMotion ? false : { opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={reduceMotion ? undefined : { opacity: 0, y: -8 }}
      transition={{ duration: 0.32, ease }}
    >
      <form
        className="flex flex-col gap-10"
        onSubmit={(event) => {
          event.preventDefault();
          if (!pending) onNext?.();
        }}
      >
        <header className="flex flex-col gap-3">
          <h1 className="bk-page-title">{title}</h1>
          {description ? (
            <p className="bk-support max-w-xl text-[16px]">{description}</p>
          ) : null}
        </header>

        <div className="flex flex-col gap-10">{children}</div>

        <div className="flex flex-col gap-4 pt-2">
          {footerNote ? (
            <p className="bk-support max-w-xl">{footerNote}</p>
          ) : null}
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:items-center sm:justify-between">
            {showBack ? (
              <Button
                type="button"
                variant="ghost"
                onClick={onBack}
                disabled={pending}
              >
                {backLabel}
              </Button>
            ) : (
              <span />
            )}
            {onNext ? (
              <Button type="submit" disabled={pending}>
                {pending ? "Working…" : nextLabel}
              </Button>
            ) : null}
          </div>
        </div>
      </form>
    </motion.div>
  );
}
