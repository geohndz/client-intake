import { STATUS_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function StatusChip({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "bk-chip uppercase tracking-[0.04em]",
        status === "new" && "bg-[var(--bk-ink)] text-white",
        status === "archived" || status === "declined"
          ? "opacity-70"
          : undefined,
        className
      )}
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
