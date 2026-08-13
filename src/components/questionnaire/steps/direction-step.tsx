"use client";

import { useState } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormSection } from "@/components/questionnaire/form-section";
import { TagOption } from "@/components/questionnaire/option-card";
import { StepShell } from "@/components/questionnaire/step-shell";
import { STYLE_TAGS } from "@/lib/constants";
import { clearError, fieldErrors, focusFirstError } from "@/lib/questionnaire/errors";
import { directionConversationSchema } from "@/lib/questionnaire/schema";
import { useQuestionnaireStore } from "@/lib/questionnaire/store";

export function DirectionStep({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const goals = useQuestionnaireStore((s) => s.data.goals);
  const creative = useQuestionnaireStore((s) => s.data.creative);
  const patch = useQuestionnaireStore((s) => s.patch);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function toggleStyle(tag: (typeof STYLE_TAGS)[number]) {
    const next = creative.styles.includes(tag)
      ? creative.styles.filter((t) => t !== tag)
      : [...creative.styles, tag];
    patch("creative", { styles: next });
  }

  function continueNext() {
    const result = directionConversationSchema.safeParse({ goals, creative });
    if (!result.success) {
      const next = fieldErrors(result.error);
      setErrors(next);
      focusFirstError(next);
      return;
    }
    setErrors({});
    patch("goals", result.data.goals);
    patch("creative", result.data.creative);
    onNext();
  }

  return (
    <StepShell
      title="Goals & Direction"
      description="What should this project accomplish, and what should it feel like?"
      onBack={onBack}
      onNext={continueNext}
    >
      <FormSection title="Goals">
        <Field
          label="What is the #1 thing you want this project to accomplish?"
          htmlFor="primaryGoal"
          error={errors.primaryGoal || errors["goals.primaryGoal"]}
        >
          <Textarea
            id="primaryGoal"
            className="min-h-[160px]"
            value={goals.primaryGoal ?? ""}
            onChange={(e) => {
              setErrors((prev) => clearError(prev, "primaryGoal"));
              patch("goals", { primaryGoal: e.target.value });
            }}
          />
        </Field>
        <Field
          label="What would make this project a success?"
          htmlFor="success"
          optional
          quiet
        >
          <Textarea
            id="success"
            className="min-h-[96px]"
            value={goals.success ?? ""}
            onChange={(e) => patch("goals", { success: e.target.value })}
          />
        </Field>
        <Field
          label="What problem are you hoping this project solves?"
          htmlFor="problem"
          optional
          quiet
        >
          <Textarea
            id="problem"
            className="min-h-[96px]"
            value={goals.problem ?? ""}
            onChange={(e) => patch("goals", { problem: e.target.value })}
          />
        </Field>
      </FormSection>

      <FormSection title="Creative Direction">
        <Field
          label="How would you describe the visual direction you're looking for?"
          hint="These are prompts, not requirements."
          optional
        >
          <div className="flex flex-wrap gap-2.5" data-field="styles">
            {STYLE_TAGS.map((tag) => (
              <TagOption
                key={tag}
                label={tag}
                selected={creative.styles.includes(tag)}
                onToggle={() => toggleStyle(tag)}
              />
            ))}
          </div>
        </Field>

        <div className="bk-tile flex flex-col gap-3 px-5 py-6">
          <Field
            label="Have a moodboard or collection of references?"
            htmlFor="inspirationBoardUrl"
            hint="Share a Pinterest, Are.na, Cosmos, or other board."
            optional
          >
            <Input
              id="inspirationBoardUrl"
              inputMode="url"
              placeholder="https://"
              value={creative.inspirationBoardUrl ?? ""}
              onChange={(e) =>
                patch("creative", { inspirationBoardUrl: e.target.value })
              }
            />
          </Field>
        </div>

        <Field
          label="Are there colors you'd like to use?"
          htmlFor="colors"
          optional
          quiet
        >
          <Input
            id="colors"
            value={creative.colors ?? ""}
            onChange={(e) => patch("creative", { colors: e.target.value })}
          />
        </Field>
        <Field
          label="Are there colors you'd like to avoid?"
          htmlFor="colorsToAvoid"
          optional
          quiet
        >
          <Input
            id="colorsToAvoid"
            value={creative.colorsToAvoid ?? ""}
            onChange={(e) =>
              patch("creative", { colorsToAvoid: e.target.value })
            }
          />
        </Field>
        <Field
          label="What brands, websites, designers, or visual styles inspire you?"
          htmlFor="inspiration"
          optional
          quiet
        >
          <Textarea
            id="inspiration"
            className="min-h-[96px]"
            value={creative.inspiration ?? ""}
            onChange={(e) =>
              patch("creative", { inspiration: e.target.value })
            }
          />
        </Field>
        <Field
          label="Is there anything you definitely don't want?"
          htmlFor="dislikes"
          optional
          quiet
        >
          <Textarea
            id="dislikes"
            className="min-h-[96px]"
            value={creative.dislikes ?? ""}
            onChange={(e) => patch("creative", { dislikes: e.target.value })}
          />
        </Field>
      </FormSection>
    </StepShell>
  );
}
