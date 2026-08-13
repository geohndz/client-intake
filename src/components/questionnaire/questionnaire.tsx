"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { BrandMark } from "@/components/brand/logo";
import { SaveToast } from "@/components/questionnaire/save-toast";
import { StepProgress } from "@/components/questionnaire/progress";
import {
  CONVERSATION_STEPS,
  type StepId,
} from "@/lib/questionnaire/steps";
import {
  useQuestionnaireHydrated,
  useQuestionnaireStore,
} from "@/lib/questionnaire/store";

const AboutStep = dynamic(
  () =>
    import("@/components/questionnaire/steps/about-step").then((m) => ({
      default: m.AboutStep,
    }))
);
const ProjectStep = dynamic(
  () =>
    import("@/components/questionnaire/steps/project-step").then((m) => ({
      default: m.ProjectStep,
    }))
);
const DirectionStep = dynamic(
  () =>
    import("@/components/questionnaire/steps/direction-step").then((m) => ({
      default: m.DirectionStep,
    }))
);
const ScopeStep = dynamic(
  () =>
    import("@/components/questionnaire/steps/scope-step").then((m) => ({
      default: m.ScopeStep,
    }))
);
const FinalStep = dynamic(
  () =>
    import("@/components/questionnaire/steps/final-step").then((m) => ({
      default: m.FinalStep,
    }))
);
const ReviewStep = dynamic(
  () =>
    import("@/components/questionnaire/steps/review-step").then((m) => ({
      default: m.ReviewStep,
    }))
);
const SubmittedStep = dynamic(
  () =>
    import("@/components/questionnaire/steps/submitted-step").then((m) => ({
      default: m.SubmittedStep,
    }))
);

function nextStep(id: StepId): StepId {
  if (id === "review" || id === "submitted") return id;
  const index = CONVERSATION_STEPS.findIndex((s) => s.id === id);
  if (index >= CONVERSATION_STEPS.length - 1) return "review";
  return CONVERSATION_STEPS[index + 1]?.id ?? "review";
}

function prevStep(id: StepId): StepId {
  if (id === "review") return "final";
  const index = CONVERSATION_STEPS.findIndex((s) => s.id === id);
  return CONVERSATION_STEPS[Math.max(index - 1, 0)]?.id ?? "about";
}

function WizardSkeleton() {
  return (
    <div className="flex flex-col gap-6" aria-hidden>
      <div className="h-3 w-40 rounded-full bg-[var(--bk-tile-2)]" />
      <div className="h-10 w-2/3 rounded-full bg-[var(--bk-tile-2)]" />
      <div className="h-24 rounded-[22px] bg-[var(--bk-tile)]" />
      <div className="h-24 rounded-[22px] bg-[var(--bk-tile)]" />
    </div>
  );
}

export function Questionnaire() {
  const hydrated = useQuestionnaireHydrated();
  const stepId = useQuestionnaireStore((s) => s.stepId);
  const setStep = useQuestionnaireStore((s) => s.setStep);
  const returnToReview = useRef(false);
  const [savedToast, setSavedToast] = useState(false);
  const toastTimer = useRef<number>(0);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [stepId]);

  useEffect(() => {
    return () => window.clearTimeout(toastTimer.current);
  }, []);

  function flashSaved() {
    setSavedToast(true);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setSavedToast(false), 2200);
  }

  function jump(id: StepId) {
    if (stepId === "review") returnToReview.current = true;
    setStep(id);
  }

  function goNext(from: StepId) {
    flashSaved();
    if (returnToReview.current) {
      returnToReview.current = false;
      setStep("review");
      return;
    }
    setStep(nextStep(from));
  }

  return (
    <div className="relative min-h-dvh bg-[var(--bk-field)]">
      <div className="mx-auto flex min-h-dvh w-full max-w-[880px] flex-col px-5 py-6 md:px-8 md:py-10">
        <header className="mb-8 flex flex-col gap-6 md:mb-12">
          <BrandMark />
          {hydrated ? (
            <StepProgress currentId={stepId} onJump={jump} />
          ) : (
            <div className="h-16 rounded-[18px] bg-[var(--bk-tile)]" />
          )}
        </header>

        <main className="bk-card flex-1 md:px-10 md:py-10">
          {!hydrated ? (
            <WizardSkeleton />
          ) : (
            <AnimatePresence mode="wait">
              {stepId === "about" ? (
                <AboutStep
                  key="about"
                  onNext={() => goNext("about")}
                />
              ) : null}
              {stepId === "project" ? (
                <ProjectStep
                  key="project"
                  onBack={() => setStep(prevStep("project"))}
                  onNext={() => goNext("project")}
                />
              ) : null}
              {stepId === "direction" ? (
                <DirectionStep
                  key="direction"
                  onBack={() => setStep(prevStep("direction"))}
                  onNext={() => goNext("direction")}
                />
              ) : null}
              {stepId === "scope" ? (
                <ScopeStep
                  key="scope"
                  onBack={() => setStep(prevStep("scope"))}
                  onNext={() => goNext("scope")}
                />
              ) : null}
              {stepId === "final" ? (
                <FinalStep
                  key="final"
                  onBack={() => setStep(prevStep("final"))}
                  onNext={() => goNext("final")}
                />
              ) : null}
              {stepId === "review" ? (
                <ReviewStep
                  key="review"
                  onBack={() => setStep(prevStep("review"))}
                  onJump={jump}
                />
              ) : null}
              {stepId === "submitted" ? (
                <SubmittedStep key="submitted" />
              ) : null}
            </AnimatePresence>
          )}
        </main>
      </div>
      <SaveToast visible={savedToast} />
    </div>
  );
}
