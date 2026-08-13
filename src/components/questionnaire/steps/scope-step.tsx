"use client";

import { useMemo, useState } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FileUpload } from "@/components/questionnaire/file-upload";
import { FormSection } from "@/components/questionnaire/form-section";
import {
  OptionCard,
  OptionGroup,
} from "@/components/questionnaire/option-card";
import { StepShell } from "@/components/questionnaire/step-shell";
import { BUDGET_RANGES } from "@/lib/constants";
import { formatRelativeFromToday } from "@/lib/format";
import { getDeliverablesForTypes } from "@/lib/questionnaire/deliverables";
import { clearError, fieldErrors, focusFirstError } from "@/lib/questionnaire/errors";
import { scopeConversationSchema } from "@/lib/questionnaire/schema";
import { useQuestionnaireStore } from "@/lib/questionnaire/store";

export function ScopeStep({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const projectTypes = useQuestionnaireStore((s) => s.data.project.projectTypes);
  const deliverables = useQuestionnaireStore((s) => s.data.deliverables);
  const timeline = useQuestionnaireStore((s) => s.data.timeline);
  const patch = useQuestionnaireStore((s) => s.patch);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const relative = formatRelativeFromToday(timeline.idealCompletionDate);

  const options = useMemo(
    () => getDeliverablesForTypes(projectTypes),
    [projectTypes]
  );

  function toggle(item: string) {
    const next = deliverables.deliverables.includes(item)
      ? deliverables.deliverables.filter((t) => t !== item)
      : [...deliverables.deliverables, item];
    setErrors((prev) => clearError(prev, "deliverables"));
    patch("deliverables", { deliverables: next });
  }

  function continueNext() {
    const result = scopeConversationSchema.safeParse({
      deliverables,
      timeline,
    });
    if (!result.success) {
      const next = fieldErrors(result.error);
      setErrors(next);
      focusFirstError(next);
      return;
    }
    setErrors({});
    patch("deliverables", result.data.deliverables);
    patch("timeline", result.data.timeline);
    onNext();
  }

  return (
    <StepShell
      title="Scope & Logistics"
      description="What are we making, when, and within what budget?"
      onBack={onBack}
      onNext={continueNext}
    >
      <FormSection title="Scope">
        <OptionGroup
          legend="What do you need from me?"
          hint="Select everything this project should include."
          multi
          fieldId="deliverables"
          error={errors.deliverables || errors["deliverables.deliverables"]}
        >
          {options.map((item) => (
            <OptionCard
              key={item}
              multi
              label={item}
              selected={deliverables.deliverables.includes(item)}
              onToggle={() => toggle(item)}
            />
          ))}
        </OptionGroup>
        {deliverables.deliverables.includes("Other") ? (
          <Field
            label="Please specify the deliverable"
            htmlFor="deliverablesOther"
            error={errors.deliverablesOther}
          >
            <Input
              id="deliverablesOther"
              value={deliverables.deliverablesOther ?? ""}
              onChange={(e) =>
                patch("deliverables", { deliverablesOther: e.target.value })
              }
            />
          </Field>
        ) : null}
      </FormSection>

      <FormSection
        title="Files & Assets"
        description="Existing logos, photos, copy, brand guidelines, references — anything that helps me get started."
      >
        <FileUpload
          category="asset"
          label="Files & Assets"
          description="Drop files here, or choose them from your computer."
        />
      </FormSection>

      <FormSection title="Timeline">
        <div className="flex flex-col gap-2">
          <Field
            label="When would you ideally like this completed?"
            htmlFor="idealCompletionDate"
            optional
          >
            <Input
              id="idealCompletionDate"
              type="date"
              value={timeline.idealCompletionDate ?? ""}
              onChange={(e) =>
                patch("timeline", { idealCompletionDate: e.target.value })
              }
            />
          </Field>
          {relative ? (
            <p className="bk-meta -mt-1" aria-live="polite">
              {relative}
            </p>
          ) : null}
        </div>
        <OptionGroup
          legend="Is there a hard deadline?"
          fieldId="hardDeadline"
          columns={3}
          error={errors.hardDeadline || errors["timeline.hardDeadline"]}
        >
          {(["Yes", "No", "Not sure"] as const).map((option) => (
            <OptionCard
              key={option}
              label={option}
              selected={timeline.hardDeadline === option}
              onToggle={() => {
                setErrors((prev) => clearError(prev, "hardDeadline"));
                patch("timeline", { hardDeadline: option });
              }}
            />
          ))}
        </OptionGroup>
        {timeline.hardDeadline === "Yes" ? (
          <Field
            label="What's the deadline, and what's happening then?"
            htmlFor="deadlineContext"
            error={errors.deadlineContext || errors["timeline.deadlineContext"]}
          >
            <Textarea
              id="deadlineContext"
              className="min-h-[96px]"
              value={timeline.deadlineContext ?? ""}
              onChange={(e) =>
                patch("timeline", { deadlineContext: e.target.value })
              }
            />
          </Field>
        ) : null}
      </FormSection>

      <FormSection title="Budget">
        <OptionGroup
          legend="What's your approximate budget for this project?"
          fieldId="budgetRange"
          error={errors.budgetRange || errors["timeline.budgetRange"]}
        >
          {BUDGET_RANGES.map((range) => (
            <OptionCard
              key={range}
              label={range}
              selected={timeline.budgetRange === range}
              onToggle={() => {
                setErrors((prev) => clearError(prev, "budgetRange"));
                patch("timeline", { budgetRange: range });
              }}
            />
          ))}
        </OptionGroup>
      </FormSection>
    </StepShell>
  );
}
