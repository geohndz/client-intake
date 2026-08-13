"use client";

import { useTransition } from "react";
import { updateProjectStatus } from "@/app/actions/admin";
import { INQUIRY_STATUSES, STATUS_LABELS } from "@/lib/constants";

export function StatusForm({
  projectId,
  status,
}: {
  projectId: string;
  status: string;
}) {
  const [pending, startTransition] = useTransition();

  return (
    <label className="flex flex-col gap-2">
      <span className="bk-meta uppercase tracking-[0.06em]">Change Status</span>
      <select
        className="h-12 rounded-[14px] border-0 bg-[var(--bk-tile)] px-4 text-[15px] font-semibold outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[3px] focus-visible:outline-[var(--bk-ink)]"
        defaultValue={status}
        disabled={pending}
        onChange={(e) => {
          const value = e.target.value;
          startTransition(async () => {
            await updateProjectStatus(projectId, value);
          });
        }}
      >
        {[...INQUIRY_STATUSES, "active", "completed"].map((value) => (
          <option key={value} value={value}>
            {STATUS_LABELS[value] ?? value}
          </option>
        ))}
      </select>
    </label>
  );
}
