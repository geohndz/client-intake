"use client";

import { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useQuestionnaireStore } from "@/lib/questionnaire/store";

const ease = [0.22, 1, 0.36, 1] as const;

export function SubmittedStep() {
  const name = useQuestionnaireStore((s) => s.data.about.fullName);
  const inquiryId = useQuestionnaireStore((s) => s.inquiryId);
  const reset = useQuestionnaireStore((s) => s.reset);
  const first = name.trim().split(/\s+/)[0] || "there";
  const reduceMotion = useReducedMotion();
  const [copied, setCopied] = useState(false);

  async function copyId() {
    if (!inquiryId) return;
    try {
      await navigator.clipboard.writeText(inquiryId);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      setCopied(false);
    }
  }

  return (
    <motion.div
      initial={reduceMotion ? false : { opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease }}
      className="flex min-h-[60vh] flex-col justify-center gap-8"
    >
      <div className="flex flex-col gap-4">
        <h1 className="bk-page-title">{`Thanks, ${first}.`}</h1>
        <p className="bk-support max-w-lg text-[17px]">
          I&apos;ve received your project inquiry and will review everything
          you&apos;ve shared.
        </p>
        <p className="bk-support max-w-lg text-[17px]">
          I&apos;ll be in touch soon with next steps.
        </p>
      </div>
      {inquiryId ? (
        <div className="flex flex-wrap items-center gap-3">
          <p className="font-mono text-[13px] text-[var(--bk-ink-2)]">
            Inquiry ID · {inquiryId}
          </p>
          <Button type="button" variant="ghost" size="xs" onClick={copyId}>
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>
      ) : null}
      <div>
        <Button type="button" variant="secondary" onClick={() => reset()}>
          Submit another inquiry
        </Button>
      </div>
    </motion.div>
  );
}
