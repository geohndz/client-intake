"use client";

import { useState } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  OptionCard,
  OptionGroup,
} from "@/components/questionnaire/option-card";
import { StepShell } from "@/components/questionnaire/step-shell";
import { REFERRAL_SOURCES } from "@/lib/constants";
import { clearError, fieldErrors, focusFirstError } from "@/lib/questionnaire/errors";
import { finalSchema } from "@/lib/questionnaire/schema";
import { useQuestionnaireStore } from "@/lib/questionnaire/store";

export function FinalStep({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const data = useQuestionnaireStore((s) => s.data.final);
  const patch = useQuestionnaireStore((s) => s.patch);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function continueNext() {
    const result = finalSchema.safeParse(data);
    if (!result.success) {
      const next = fieldErrors(result.error);
      setErrors(next);
      focusFirstError(next);
      return;
    }
    setErrors({});
    patch("final", result.data);
    onNext();
  }

  return (
    <StepShell
      title="Final Details"
      description="Anything else that would help me prepare for our conversation?"
      onBack={onBack}
      onNext={continueNext}
      nextLabel="Review"
    >
      <OptionGroup
        legend="Will you be the primary person making decisions about this project?"
        fieldId="primaryDecisionMaker"
        columns={1}
        error={errors.primaryDecisionMaker}
      >
        {(["Yes", "No", "I'm not sure yet"] as const).map((option) => (
          <OptionCard
            key={option}
            label={option}
            selected={data.primaryDecisionMaker === option}
            onToggle={() => {
              setErrors((prev) => clearError(prev, "primaryDecisionMaker"));
              patch("final", { primaryDecisionMaker: option });
            }}
          />
        ))}
      </OptionGroup>
      {data.primaryDecisionMaker === "No" ? (
        <Field
          label="Who else will be involved?"
          htmlFor="otherDecisionMakers"
          error={errors.otherDecisionMakers}
        >
          <Textarea
            id="otherDecisionMakers"
            className="min-h-[96px]"
            value={data.otherDecisionMakers ?? ""}
            onChange={(e) =>
              patch("final", { otherDecisionMakers: e.target.value })
            }
          />
        </Field>
      ) : null}

      <OptionGroup
        legend="Have you worked with a designer on a similar project before?"
        optional
        fieldId="previousDesigner"
        error={errors.previousDesigner}
      >
        {(["Yes", "No"] as const).map((option) => (
          <OptionCard
            key={option}
            label={option}
            selected={data.previousDesigner === option}
            onToggle={() => patch("final", { previousDesigner: option })}
          />
        ))}
      </OptionGroup>
      {data.previousDesigner === "Yes" ? (
        <Field
          label="What worked well or didn't work well about that experience?"
          htmlFor="previousExperience"
          error={errors.previousExperience}
        >
          <Textarea
            id="previousExperience"
            className="min-h-[96px]"
            value={data.previousExperience ?? ""}
            onChange={(e) =>
              patch("final", { previousExperience: e.target.value })
            }
          />
        </Field>
      ) : null}

      <Field
        label="Is there anything else you'd like me to know?"
        htmlFor="additionalInfo"
        optional
      >
        <Textarea
          id="additionalInfo"
          className="min-h-[180px]"
          value={data.additionalInfo ?? ""}
          onChange={(e) =>
            patch("final", { additionalInfo: e.target.value })
          }
        />
      </Field>

      <OptionGroup
        legend="How did you find me?"
        optional
        fieldId="referral"
        error={errors.referral}
      >
        {REFERRAL_SOURCES.map((source) => (
          <OptionCard
            key={source}
            label={source}
            selected={data.referral === source}
            onToggle={() => patch("final", { referral: source })}
          />
        ))}
      </OptionGroup>
      {data.referral === "Other" ? (
        <Field
          label="Please specify"
          htmlFor="referralOther"
          error={errors.referralOther}
        >
          <Input
            id="referralOther"
            value={data.referralOther ?? ""}
            onChange={(e) => patch("final", { referralOther: e.target.value })}
          />
        </Field>
      ) : null}
    </StepShell>
  );
}
