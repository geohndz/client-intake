"use client";

import { useMemo, useState } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FormSection } from "@/components/questionnaire/form-section";
import {
  OptionCard,
  OptionGroup,
} from "@/components/questionnaire/option-card";
import { StepShell } from "@/components/questionnaire/step-shell";
import {
  EXISTING_MATERIALS,
  NEW_OR_EXISTING,
  PROJECT_TYPES,
} from "@/lib/constants";
import { getConditionalFields } from "@/lib/questionnaire/conditional";
import { clearError, fieldErrors, focusFirstError } from "@/lib/questionnaire/errors";
import {
  projectConversationSchema,
} from "@/lib/questionnaire/schema";
import { useQuestionnaireStore } from "@/lib/questionnaire/store";

export function ProjectStep({
  onNext,
  onBack,
}: {
  onNext: () => void;
  onBack: () => void;
}) {
  const business = useQuestionnaireStore((s) => s.data.business);
  const project = useQuestionnaireStore((s) => s.data.project);
  const patch = useQuestionnaireStore((s) => s.patch);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const conditionalFields = useMemo(
    () => getConditionalFields(project.projectTypes),
    [project.projectTypes]
  );

  function updateBusiness(value: Partial<typeof business>) {
    const key = Object.keys(value)[0];
    if (key) setErrors((prev) => clearError(prev, `business.${key}`));
    patch("business", value);
  }

  function updateProject(value: Partial<typeof project>) {
    const key = Object.keys(value)[0];
    if (key) setErrors((prev) => clearError(prev, key));
    patch("project", value);
  }

  function toggleType(type: (typeof PROJECT_TYPES)[number]) {
    const next = project.projectTypes.includes(type)
      ? project.projectTypes.filter((t) => t !== type)
      : [...project.projectTypes, type];
    setErrors((prev) => clearError(prev, "projectTypes"));
    patch("project", { projectTypes: next });
  }

  function toggleMaterial(item: (typeof EXISTING_MATERIALS)[number]) {
    let next = project.existingMaterials.includes(item)
      ? project.existingMaterials.filter((t) => t !== item)
      : [...project.existingMaterials, item];

    if (item === "None") {
      next = project.existingMaterials.includes("None") ? [] : ["None"];
    } else {
      next = next.filter((t) => t !== "None");
    }

    patch("project", { existingMaterials: next });
  }

  function continueNext() {
    const result = projectConversationSchema.safeParse({
      business: {
        ...business,
        businessDescription: business.whatYouDo,
      },
      project,
    });
    if (!result.success) {
      const next: Record<string, string> = {};
      for (const [key, message] of Object.entries(fieldErrors(result.error))) {
        next[key.replace(/^business\./, "business.").replace(/^project\./, "")] =
          message;
      }
      setErrors(next);
      focusFirstError(next);
      return;
    }
    setErrors({});
    patch("business", {
      ...result.data.business,
      businessDescription: result.data.business.whatYouDo,
    });
    patch("project", result.data.project);
    onNext();
  }

  return (
    <StepShell
      title="The Project"
      description="Tell me a little about your business and what we're creating together."
      onBack={onBack}
      onNext={continueNext}
    >
      <FormSection title="About Your Business">
        <Field
          label="What does your business or organization do?"
          htmlFor="whatYouDo"
          error={errors.whatYouDo || errors["business.whatYouDo"]}
        >
          <Textarea
            id="whatYouDo"
            value={business.whatYouDo}
            onChange={(e) => updateBusiness({ whatYouDo: e.target.value })}
          />
        </Field>
        <Field
          label="Who are you trying to reach?"
          htmlFor="targetAudience"
          error={errors.targetAudience || errors["business.targetAudience"]}
        >
          <Textarea
            id="targetAudience"
            value={business.targetAudience}
            onChange={(e) => updateBusiness({ targetAudience: e.target.value })}
          />
        </Field>
        <Field
          label="What makes you different?"
          htmlFor="differentiation"
          optional
          quiet
        >
          <Textarea
            id="differentiation"
            className="min-h-[96px]"
            value={business.differentiation ?? ""}
            onChange={(e) =>
              updateBusiness({ differentiation: e.target.value })
            }
          />
        </Field>
      </FormSection>

      <FormSection title="What Are We Creating?">
        <OptionGroup
          legend="Project Type"
          hint="Select all that apply."
          multi
          fieldId="projectTypes"
          error={errors.projectTypes}
        >
          {PROJECT_TYPES.map((type) => (
            <OptionCard
              key={type}
              multi
              label={type}
              selected={project.projectTypes.includes(type)}
              onToggle={() => toggleType(type)}
            />
          ))}
        </OptionGroup>

        {project.projectTypes.includes("Other") ? (
          <Field
            label="Please specify the project type"
            htmlFor="projectTypeOther"
            error={errors.projectTypeOther}
          >
            <Input
              id="projectTypeOther"
              value={project.projectTypeOther ?? ""}
              onChange={(e) =>
                updateProject({ projectTypeOther: e.target.value })
              }
            />
          </Field>
        ) : null}

        <Field
          label="Tell me about the project"
          htmlFor="projectDescription"
          error={errors.projectDescription}
        >
          <Textarea
            id="projectDescription"
            value={project.projectDescription}
            onChange={(e) =>
              updateProject({ projectDescription: e.target.value })
            }
          />
        </Field>

        <OptionGroup
          legend="Is this a new project or an existing one?"
          fieldId="newOrExisting"
          columns={1}
          error={errors.newOrExisting}
        >
          {NEW_OR_EXISTING.map((option) => (
            <OptionCard
              key={option}
              label={option}
              selected={project.newOrExisting === option}
              onToggle={() => {
                setErrors((prev) => clearError(prev, "newOrExisting"));
                patch("project", { newOrExisting: option });
              }}
            />
          ))}
        </OptionGroup>

        <Field label="Why now?" htmlFor="whyNow" optional quiet>
          <Textarea
            id="whyNow"
            className="min-h-[96px]"
            value={project.whyNow ?? ""}
            onChange={(e) => updateProject({ whyNow: e.target.value })}
          />
        </Field>
      </FormSection>

      <FormSection
        title="Existing Materials"
        description="Anything you already have that I should work from."
        quiet
      >
        <OptionGroup
          legend="What can you share?"
          optional
          multi
          fieldId="existingMaterials"
        >
          {EXISTING_MATERIALS.map((item) => (
            <OptionCard
              key={item}
              multi
              label={item}
              selected={project.existingMaterials.includes(item)}
              onToggle={() => toggleMaterial(item)}
            />
          ))}
        </OptionGroup>
        {project.existingMaterials.includes("Other") ? (
          <Field
            label="Please specify the materials"
            htmlFor="existingMaterialsOther"
            error={errors.existingMaterialsOther}
          >
            <Input
              id="existingMaterialsOther"
              value={project.existingMaterialsOther ?? ""}
              onChange={(e) =>
                updateProject({ existingMaterialsOther: e.target.value })
              }
            />
          </Field>
        ) : null}
      </FormSection>

      {conditionalFields.length ? (
        <FormSection
          title="A few specifics"
          description="Just the details that help me understand this kind of project."
          quiet
        >
          {conditionalFields.map((field) => {
            const error = errors[`conditional.${field.id}`];
            const value = project.conditional[field.id] ?? "";
            return (
              <Field
                key={field.id}
                label={field.label}
                htmlFor={field.id}
                optional
                quiet
                error={error}
              >
                {field.type === "yesno" ? (
                  <div
                    className="grid gap-3 sm:grid-cols-2"
                    data-field={field.id}
                  >
                    {["Yes", "No"].map((option) => (
                      <OptionCard
                        key={option}
                        label={option}
                        selected={value === option}
                        onToggle={() => {
                          setErrors((prev) =>
                            clearError(prev, `conditional.${field.id}`)
                          );
                          patch("project", {
                            conditional: {
                              ...project.conditional,
                              [field.id]: option,
                            },
                          });
                        }}
                      />
                    ))}
                  </div>
                ) : field.type === "textarea" ? (
                  <Textarea
                    id={field.id}
                    className="min-h-[96px]"
                    value={value}
                    onChange={(e) =>
                      patch("project", {
                        conditional: {
                          ...project.conditional,
                          [field.id]: e.target.value,
                        },
                      })
                    }
                  />
                ) : (
                  <Input
                    id={field.id}
                    value={value}
                    onChange={(e) =>
                      patch("project", {
                        conditional: {
                          ...project.conditional,
                          [field.id]: e.target.value,
                        },
                      })
                    }
                  />
                )}
              </Field>
            );
          })}
        </FormSection>
      ) : null}
    </StepShell>
  );
}
