"use client";

import { useState } from "react";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import {
  OptionCard,
  OptionGroup,
} from "@/components/questionnaire/option-card";
import { StepShell } from "@/components/questionnaire/step-shell";
import { CONTACT_METHODS } from "@/lib/constants";
import { clearError, fieldErrors, focusFirstError } from "@/lib/questionnaire/errors";
import { aboutSchema } from "@/lib/questionnaire/schema";
import { useQuestionnaireStore } from "@/lib/questionnaire/store";

export function AboutStep({ onNext }: { onNext: () => void }) {
  const data = useQuestionnaireStore((s) => s.data.about);
  const patch = useQuestionnaireStore((s) => s.patch);
  const [errors, setErrors] = useState<Record<string, string>>({});

  function update(value: Partial<typeof data>) {
    const key = Object.keys(value)[0];
    if (key) setErrors((prev) => clearError(prev, key));
    patch("about", value);
  }

  function continueNext() {
    const result = aboutSchema.safeParse(data);
    if (!result.success) {
      const next = fieldErrors(result.error);
      setErrors(next);
      focusFirstError(next);
      return;
    }
    setErrors({});
    patch("about", result.data);
    onNext();
  }

  return (
    <StepShell
      title="About You"
      description="A few basics so I know who I'm working with."
      showBack={false}
      onNext={continueNext}
    >
      <Field label="Full Name" htmlFor="fullName" error={errors.fullName}>
        <Input
          id="fullName"
          autoComplete="name"
          value={data.fullName}
          onChange={(e) => update({ fullName: e.target.value })}
        />
      </Field>
      <Field label="Email" htmlFor="email" error={errors.email}>
        <Input
          id="email"
          type="email"
          autoComplete="email"
          value={data.email}
          onChange={(e) => update({ email: e.target.value })}
        />
      </Field>
      <Field
        label="Company / Organization"
        htmlFor="company"
        error={errors.company}
      >
        <Input
          id="company"
          autoComplete="organization"
          value={data.company}
          onChange={(e) => update({ company: e.target.value })}
        />
      </Field>
      <Field label="Website" htmlFor="website" optional error={errors.website}>
        <Input
          id="website"
          inputMode="url"
          autoComplete="url"
          placeholder="yourwebsite.com"
          value={data.website ?? ""}
          onChange={(e) => update({ website: e.target.value })}
        />
      </Field>
      <Field label="Social Media" htmlFor="social" optional>
        <Input
          id="social"
          value={data.social ?? ""}
          onChange={(e) => update({ social: e.target.value })}
        />
      </Field>
      <OptionGroup
        legend="Preferred Contact Method"
        optional
        fieldId="preferredContact"
        error={errors.preferredContact}
      >
        {CONTACT_METHODS.map((method) => (
          <OptionCard
            key={method}
            label={method}
            selected={data.preferredContact === method}
            onToggle={() => update({ preferredContact: method })}
          />
        ))}
      </OptionGroup>
      {data.preferredContact === "Phone" || data.preferredContact === "Text" ? (
        <Field
          label="Phone Number"
          htmlFor="phone"
          error={errors.phone}
          hint="So I can reach you by phone or text."
        >
          <Input
            id="phone"
            type="tel"
            autoComplete="tel"
            value={data.phone ?? ""}
            onChange={(e) => update({ phone: e.target.value })}
          />
        </Field>
      ) : null}
      {data.preferredContact === "Other" ? (
        <Field
          label="Please specify"
          htmlFor="preferredContactOther"
          error={errors.preferredContactOther}
        >
          <Input
            id="preferredContactOther"
            value={data.preferredContactOther ?? ""}
            onChange={(e) =>
              update({ preferredContactOther: e.target.value })
            }
          />
        </Field>
      ) : null}
    </StepShell>
  );
}
