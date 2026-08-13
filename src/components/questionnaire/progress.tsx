"use client";

import {
  CONVERSATION_STEPS,
  type StepId,
} from "@/lib/questionnaire/steps";
import { cn } from "@/lib/utils";

const SHORT_TITLE: Record<string, string> = {
  about: "About",
  project: "Project",
  direction: "Goals",
  scope: "Scope",
  final: "Final",
};

export function StepProgress({
  currentId,
  onJump,
}: {
  currentId: StepId;
  onJump?: (id: StepId) => void;
}) {
  if (currentId === "submitted") return null;

  const isReview = currentId === "review";
  const currentIndex = CONVERSATION_STEPS.findIndex((s) => s.id === currentId);
  const activeIndex = isReview
    ? CONVERSATION_STEPS.length - 1
    : Math.max(currentIndex, 0);
  const lastIndex = CONVERSATION_STEPS.length - 1;
  const fill = isReview ? 1 : lastIndex === 0 ? 1 : activeIndex / lastIndex;
  const inset = `${100 / (CONVERSATION_STEPS.length * 2)}%`;

  return (
    <nav aria-label="Inquiry progress" className="w-full">
      <ol className="relative flex items-start">
        <span
          className="pointer-events-none absolute top-5 h-[2px] rounded-full bg-[var(--bk-tile-2)]"
          style={{ left: inset, right: inset }}
          aria-hidden
        />
        <span
          className="pointer-events-none absolute top-5 h-[2px] rounded-full bg-[var(--bk-ink)] transition-[width] duration-300 ease-out"
          style={{
            left: inset,
            width: `calc((100% - 2 * ${inset}) * ${fill})`,
          }}
          aria-hidden
        />

        {CONVERSATION_STEPS.map((step, index) => {
          const complete = index < activeIndex || isReview;
          const currentStep = !isReview && index === activeIndex;
          const filled = complete || currentStep || isReview;
          const canJump = Boolean(onJump) && (complete || currentStep);

          return (
            <li key={step.id} className="relative z-10 flex min-w-0 flex-1 flex-col items-center">
              <button
                type="button"
                disabled={!canJump}
                onClick={() => canJump && onJump?.(step.id)}
                aria-current={currentStep ? "step" : undefined}
                aria-label={`${step.number}. ${step.title}`}
                className={cn(
                  "flex w-full flex-col items-center gap-2.5 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[4px] focus-visible:outline-[var(--bk-ink)]",
                  canJump ? "cursor-pointer" : "cursor-default"
                )}
              >
                <span
                  className={cn(
                    "flex size-10 items-center justify-center rounded-full font-mono text-[12px] font-semibold tracking-tight ring-4 ring-[var(--bk-field)] transition-colors",
                    filled
                      ? "bg-[var(--bk-ink)] text-white"
                      : "bg-[var(--bk-tile-2)] text-[var(--bk-ink-3)]"
                  )}
                >
                  {step.number}
                </span>
                <span
                  className={cn(
                    "max-w-[4.8rem] text-center text-[11px] font-semibold leading-tight sm:max-w-[7.5rem] sm:text-[12px]",
                    currentStep || isReview
                      ? "text-[var(--bk-ink)]"
                      : "text-[var(--bk-ink-3)]"
                  )}
                >
                  <span className="sm:hidden">{SHORT_TITLE[step.id]}</span>
                  <span className="hidden sm:inline">{step.title}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ol>

      {isReview ? (
        <div className="mt-6 flex flex-col items-center gap-1 text-center">
          <p
            className="text-[15px] font-semibold tracking-tight text-[var(--bk-ink)]"
            aria-live="polite"
          >
            Almost there.
          </p>
          <p className="bk-support">
            Review your project details before sending your inquiry.
          </p>
        </div>
      ) : null}
    </nav>
  );
}
