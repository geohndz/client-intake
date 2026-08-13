import { cn } from "@/lib/utils";

export function EmptyState({
  title,
  description,
  className,
}: {
  title: string;
  description: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "bk-card flex flex-col items-start gap-2 py-12",
        className
      )}
    >
      <h3 className="bk-section-title">{title}</h3>
      <p className="bk-support max-w-md">{description}</p>
    </div>
  );
}
