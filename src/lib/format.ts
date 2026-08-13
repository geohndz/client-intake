const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

/** Parse a Date, ISO timestamp, or calendar date (`YYYY-MM-DD`) without UTC shift. */
export function parseDateValue(value?: Date | string | null): Date | null {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const trimmed = value.trim();
  if (!trimmed) return null;
  const dateOnly = DATE_ONLY.exec(trimmed);
  if (dateOnly) {
    const date = new Date(
      Number(dateOnly[1]),
      Number(dateOnly[2]) - 1,
      Number(dateOnly[3])
    );
    return Number.isNaN(date.getTime()) ? null : date;
  }
  const date = new Date(trimmed);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value?: Date | string | null) {
  const date = parseDateValue(value);
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatShortDate(value?: Date | string | null) {
  const date = parseDateValue(value);
  if (!date) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export function formatBytes(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function projectTitleFromTypes(types: string[], company: string) {
  if (!types.length) return `${company} Project`;
  if (types.length === 1) return types[0];
  if (types.length === 2) return `${types[0]} + ${types[1]}`;
  return `${types[0]} + ${types.length - 1} more`;
}

function formatDecimalCount(value: number) {
  const rounded = Math.round(value * 10) / 10;
  return Number.isInteger(rounded) ? String(rounded) : rounded.toFixed(1);
}

/** Relative duration from today → target date (days / weeks / months). */
export function formatRelativeFromToday(dateValue?: string | null) {
  if (!dateValue) return null;
  const target = parseDateValue(dateValue);
  if (!target) return null;
  target.setHours(12, 0, 0, 0);

  const today = new Date();
  today.setHours(12, 0, 0, 0);

  const days = Math.round(
    (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  const absDays = Math.abs(days);
  const suffix = days < 0 ? " ago" : "";

  if (absDays === 0) return "Today";
  if (absDays < 7) {
    return `${absDays} ${absDays === 1 ? "day" : "days"}${suffix}`;
  }
  if (absDays <= 28) {
    const weeks = absDays / 7;
    const label = formatDecimalCount(weeks);
    return `${label} ${label === "1" ? "week" : "weeks"}${suffix}`;
  }
  const months = absDays / 30.44;
  const label = formatDecimalCount(months);
  return `${label} ${label === "1" ? "month" : "months"}${suffix}`;
}
