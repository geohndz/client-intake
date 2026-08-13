"use client";

import { useState, useTransition } from "react";
import { submitInquiry } from "@/app/actions/submit-inquiry";
import { Button } from "@/components/ui/button";
import { StepShell } from "@/components/questionnaire/step-shell";
import { formatDate } from "@/lib/format";
import type { StepId } from "@/lib/questionnaire/steps";
import { useQuestionnaireStore } from "@/lib/questionnaire/store";

function ReviewBlock({
  title,
  children,
  onEdit,
}: {
  title: string;
  children: React.ReactNode;
  onEdit: () => void;
}) {
  return (
    <section className="flex flex-col gap-3 border-b border-[var(--bk-hairline)] py-6 first:pt-0 last:border-b-0">
      <div className="flex items-start justify-between gap-3">
        <h2 className="bk-card-title uppercase tracking-[0.06em] text-[var(--bk-ink-2)]">
          {title}
        </h2>
        <Button type="button" variant="ghost" size="xs" onClick={onEdit}>
          Edit
        </Button>
      </div>
      <div className="flex flex-col gap-1 text-[15px] leading-relaxed text-[var(--bk-ink)]">
        {children}
      </div>
    </section>
  );
}

function Line({ children }: { children?: React.ReactNode }) {
  if (!children) return null;
  return <p>{children}</p>;
}

export function ReviewStep({
  onBack,
  onJump,
}: {
  onBack: () => void;
  onJump: (id: StepId) => void;
}) {
  const data = useQuestionnaireStore((s) => s.data);
  const setSubmission = useQuestionnaireStore((s) => s.setSubmission);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function submit() {
    setError(null);
    startTransition(async () => {
      const result = await submitInquiry(data);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setSubmission(result.projectId, result.inquiryId);
      try {
        localStorage.removeItem("gh-questionnaire-draft");
        localStorage.removeItem("gh-questionnaire-draft-v2");
      } catch {
        // ignore
      }
    });
  }

  const contact =
    data.about.preferredContact === "Other"
      ? data.about.preferredContactOther
      : data.about.preferredContact;

  return (
    <StepShell
      title="That's everything I need."
      description="Take a look before you send it."
      onBack={onBack}
      onNext={submit}
      nextLabel="Submit Inquiry"
      pending={pending}
      footerNote="By submitting this inquiry, you confirm that the information above is accurate."
    >
      <ReviewBlock title="About You" onEdit={() => onJump("about")}>
        <p className="font-semibold">{data.about.fullName}</p>
        <Line>{data.about.email}</Line>
        <Line>{data.about.company}</Line>
        <Line>{data.about.website}</Line>
        <Line>{data.about.social}</Line>
        <Line>{data.about.phone}</Line>
        {contact ? <p className="bk-meta">Contact via {contact}</p> : null}
      </ReviewBlock>

      <ReviewBlock title="The Project" onEdit={() => onJump("project")}>
        <p className="font-semibold">
          {data.project.projectTypes.join(" + ") || "—"}
        </p>
        <Line>{data.project.projectTypeOther}</Line>
        <Line>{data.business.whatYouDo}</Line>
        <Line>{data.business.targetAudience}</Line>
        <Line>{data.business.differentiation}</Line>
        <p className="bk-support">{data.project.projectDescription}</p>
        <Line>{data.project.newOrExisting}</Line>
        <Line>{data.project.whyNow ? `Why now: ${data.project.whyNow}` : null}</Line>
        {data.project.existingMaterials.length ? (
          <p className="bk-meta">
            Materials: {data.project.existingMaterials.join(", ")}
          </p>
        ) : null}
      </ReviewBlock>

      <ReviewBlock title="Goals & Direction" onEdit={() => onJump("direction")}>
        <p>{data.goals.primaryGoal}</p>
        <Line>{data.goals.success}</Line>
        <Line>{data.goals.problem}</Line>
        <p>
          {data.creative.styles.length
            ? data.creative.styles.join(" · ")
            : null}
        </p>
        <Line>{data.creative.colors}</Line>
        <Line>{data.creative.inspiration}</Line>
        {data.creative.inspirationBoardUrl ? (
          <p className="bk-meta">{data.creative.inspirationBoardUrl}</p>
        ) : null}
        <Line>{data.creative.dislikes}</Line>
      </ReviewBlock>

      <ReviewBlock title="Scope & Logistics" onEdit={() => onJump("scope")}>
        <p>{data.deliverables.deliverables.join(" · ") || "—"}</p>
        <p className="font-semibold">{data.timeline.budgetRange}</p>
        <Line>
          {data.timeline.idealCompletionDate
            ? formatDate(data.timeline.idealCompletionDate)
            : null}
        </Line>
        {data.timeline.hardDeadline ? (
          <p className="bk-meta">
            Hard deadline: {data.timeline.hardDeadline}
            {data.timeline.deadlineContext
              ? ` — ${data.timeline.deadlineContext}`
              : ""}
          </p>
        ) : null}
        <p className="bk-meta">
          {data.pendingUploads.length === 0
            ? "No files attached"
            : `${data.pendingUploads.length} ${
                data.pendingUploads.length === 1 ? "file" : "files"
              } attached`}
        </p>
      </ReviewBlock>

      <ReviewBlock title="Final Details" onEdit={() => onJump("final")}>
        {data.final.primaryDecisionMaker ? (
          <p>
            {data.final.primaryDecisionMaker === "Yes"
              ? "Primary decision maker"
              : data.final.primaryDecisionMaker === "No"
                ? `Others involved: ${data.final.otherDecisionMakers || "—"}`
                : "Decision maker still TBD"}
          </p>
        ) : null}
        {data.final.previousDesigner ? (
          <p className="bk-meta">
            Previous designer: {data.final.previousDesigner}
          </p>
        ) : null}
        <Line>{data.final.previousExperience}</Line>
        <Line>{data.final.additionalInfo}</Line>
        {data.final.referral ? (
          <p className="bk-meta">
            Found via {data.final.referral}
            {data.final.referral === "Other" && data.final.referralOther
              ? ` — ${data.final.referralOther}`
              : ""}
          </p>
        ) : null}
      </ReviewBlock>

      {error ? (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      ) : null}
    </StepShell>
  );
}
