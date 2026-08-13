export const PROJECT_STATUSES = [
  "new",
  "reviewing",
  "contacted",
  "proposal_sent",
  "accepted",
  "declined",
  "archived",
  "active",
  "completed",
] as const;

export const INQUIRY_STATUSES = [
  "new",
  "reviewing",
  "contacted",
  "proposal_sent",
  "accepted",
  "declined",
  "archived",
] as const;

export const STATUS_LABELS: Record<string, string> = {
  new: "New",
  reviewing: "Reviewing",
  contacted: "Contacted",
  proposal_sent: "Proposal Sent",
  accepted: "Accepted",
  declined: "Declined",
  archived: "Archived",
  active: "Active",
  completed: "Completed",
};

/** Semantic chip colors — project data, not chrome. Contrast meets WCAG AA on white. */
export const STATUS_COLORS: Record<string, { bg: string; fg: string }> = {
  new: { bg: "#0A0A0A", fg: "#FFFFFF" },
  reviewing: { bg: "#F3E6C8", fg: "#5C4310" },
  contacted: { bg: "#D7E4F2", fg: "#1E4A73" },
  proposal_sent: { bg: "#DEE7E4", fg: "#16463A" },
  accepted: { bg: "#CBF94F", fg: "#0A0A0A" },
  declined: { bg: "#FADCD0", fg: "#9A3412" },
  archived: { bg: "#E8E8E8", fg: "#5F5F5F" },
  active: { bg: "#16463A", fg: "#FFFFFF" },
  completed: { bg: "#1F3D2C", fg: "#FFFFFF" },
};

export const BUDGET_RANGES = [
  "Under $500",
  "$500–$1,000",
  "$1,000–$2,500",
  "$2,500–$5,000",
  "$5,000–$10,000",
  "$10,000+",
  "I'm not sure yet",
] as const;

export const PROJECT_TYPES = [
  "Brand Identity",
  "Logo Design",
  "Website",
  "Web Design",
  "Packaging",
  "Print Design",
  "Marketing / Campaign",
  "Social Media",
  "Illustration",
  "Other",
] as const;

export const STYLE_TAGS = [
  "Minimal",
  "Bold",
  "Editorial",
  "Playful",
  "Elegant",
  "Experimental",
  "Technical",
  "Organic",
  "Classic",
  "Modern",
  "Luxury",
  "Friendly",
] as const;

export const CONTACT_METHODS = ["Email", "Phone", "Text", "Other"] as const;
export const COMM_METHODS = ["Email", "Phone", "Text", "Video call"] as const;

export const REFERRAL_SOURCES = [
  "Referral",
  "Instagram",
  "LinkedIn",
  "Google",
  "Website",
  "Previous client",
  "Other",
] as const;

export const EXISTING_MATERIALS = [
  "Existing logo",
  "Brand guidelines",
  "Website",
  "Photography",
  "Copy/content",
  "Existing design files",
  "None",
  "Other",
] as const;

export const NEW_OR_EXISTING = [
  "Starting from scratch",
  "Redesigning something existing",
  "Rebranding",
  "Expanding an existing system",
] as const;

export const DELIVERABLE_OPTIONS = [
  "Logo",
  "Logo variations",
  "Color palette",
  "Typography",
  "Brand guidelines",
  "Social templates",
  "Website",
  "Mobile layouts",
  "Packaging",
  "Print materials",
  "Presentation templates",
  "Other",
] as const;
