export const CONVERSATION_STEPS = [
  {
    id: "about",
    number: "01",
    title: "About You",
    prompt: "Who are you?",
  },
  {
    id: "project",
    number: "02",
    title: "The Project",
    prompt: "What do you do, and what are we creating?",
  },
  {
    id: "direction",
    number: "03",
    title: "Goals & Direction",
    prompt: "Why are we doing this, and what should it feel like?",
  },
  {
    id: "scope",
    number: "04",
    title: "Scope & Logistics",
    prompt: "What do you need, when, and within what budget?",
  },
  {
    id: "final",
    number: "05",
    title: "Final Details",
    prompt: "Anything else I should know?",
  },
] as const;

export type ConversationId = (typeof CONVERSATION_STEPS)[number]["id"];

export type StepId = ConversationId | "review" | "submitted";

export const FORM_STEPS = CONVERSATION_STEPS;

const LEGACY_STEP_MAP: Record<string, StepId> = {
  about: "about",
  business: "project",
  project: "project",
  goals: "direction",
  creative: "direction",
  deliverables: "scope",
  timeline: "scope",
  final: "final",
  review: "review",
  submitted: "about",
};

export function migrateStepId(id: unknown): StepId {
  if (typeof id !== "string") return "about";
  return LEGACY_STEP_MAP[id] ?? "about";
}

export function getConversationIndex(id: StepId) {
  return CONVERSATION_STEPS.findIndex((s) => s.id === id);
}
