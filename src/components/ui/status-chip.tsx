import { STATUS_COLORS, STATUS_LABELS } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function StatusChip({
  status,
  className,
}: {
  status: string;
  className?: string;
}) {
  const colors = STATUS_COLORS[status];

  return (
    <span
      className={cn("bk-chip uppercase tracking-[0.04em]", className)}
      style={
        colors
          ? { backgroundColor: colors.bg, color: colors.fg }
          : undefined
      }
    >
      {STATUS_LABELS[status] ?? status}
    </span>
  );
}
