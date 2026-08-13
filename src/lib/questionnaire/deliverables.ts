import { DELIVERABLE_OPTIONS } from "@/lib/constants";

const BY_TYPE: Record<string, string[]> = {
  "Brand Identity": [
    "Logo",
    "Logo variations",
    "Color palette",
    "Typography",
    "Brand guidelines",
    "Social templates",
    "Presentation templates",
    "Other",
  ],
  "Logo Design": ["Logo", "Logo variations", "Color palette", "Other"],
  Website: ["Website", "Mobile layouts", "Other"],
  "Web Design": ["Website", "Mobile layouts", "Other"],
  Packaging: ["Packaging", "Logo", "Color palette", "Other"],
  "Print Design": ["Print materials", "Other"],
  "Marketing / Campaign": [
    "Social templates",
    "Print materials",
    "Presentation templates",
    "Other",
  ],
  "Social Media": ["Social templates", "Other"],
  Illustration: ["Other"],
  Other: [...DELIVERABLE_OPTIONS],
};

export function getDeliverablesForTypes(projectTypes: string[]): string[] {
  if (!projectTypes.length) return [...DELIVERABLE_OPTIONS];

  const set = new Set<string>();
  for (const type of projectTypes) {
    for (const item of BY_TYPE[type] ?? ["Other"]) {
      set.add(item);
    }
  }
  return Array.from(set);
}
