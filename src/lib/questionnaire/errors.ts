import type { ZodError } from "zod";

export function fieldErrors(error: ZodError): Record<string, string> {
  const next: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!next[key]) next[key] = issue.message;
  }
  return next;
}

export function clearError(
  errors: Record<string, string>,
  key: string
): Record<string, string> {
  if (!(key in errors)) return errors;
  const next = { ...errors };
  delete next[key];
  return next;
}

export function focusFirstError(errors: Record<string, string>) {
  const first = Object.keys(errors)[0];
  if (!first) return;

  const id = first.replaceAll(".", "-");
  const el =
    document.getElementById(first) ||
    document.getElementById(id) ||
    document.querySelector<HTMLElement>(`[data-field="${first}"]`);

  const target = el
    ? el.matches("input, textarea, select, button")
      ? el
      : (el.querySelector<HTMLElement>("input, textarea, select, button") ?? el)
    : document.querySelector<HTMLElement>("[role='alert']");

  target?.scrollIntoView({ behavior: "smooth", block: "center" });
  if (target instanceof HTMLElement) target.focus({ preventScroll: true });
}
