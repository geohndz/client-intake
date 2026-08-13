export type ConditionalField = {
  id: string;
  label: string;
  type: "text" | "textarea" | "yesno" | "number";
  required?: boolean;
};

export const CONDITIONAL_BY_TYPE: Record<string, ConditionalField[]> = {
  "Brand Identity": [
    { id: "needLogo", label: "Do you need a logo?", type: "yesno", required: true },
    {
      id: "needFullIdentity",
      label: "Do you need a complete visual identity?",
      type: "yesno",
      required: true,
    },
    {
      id: "needGuidelines",
      label: "Do you need brand guidelines?",
      type: "yesno",
      required: true,
    },
    {
      id: "identityUsage",
      label: "Where will the identity be used?",
      type: "textarea",
      required: true,
    },
    {
      id: "mustRemainElements",
      label: "Are there existing brand elements that must remain?",
      type: "textarea",
    },
  ],
  Website: [
    {
      id: "websiteNewOrRedesign",
      label: "Is this a new website or redesign?",
      type: "text",
      required: true,
    },
    {
      id: "pageCount",
      label: "How many pages do you anticipate?",
      type: "text",
      required: true,
    },
    {
      id: "hasCopy",
      label: "Do you already have website copy?",
      type: "yesno",
      required: true,
    },
    {
      id: "needDevelopment",
      label: "Do you need development?",
      type: "yesno",
      required: true,
    },
    {
      id: "needCms",
      label: "Do you need CMS functionality?",
      type: "yesno",
      required: true,
    },
    { id: "hasDomain", label: "Do you have a domain?", type: "yesno", required: true },
    { id: "hasHosting", label: "Do you have hosting?", type: "yesno", required: true },
  ],
  Packaging: [
    {
      id: "productPackage",
      label: "What product/package is being designed?",
      type: "textarea",
      required: true,
    },
    { id: "skuCount", label: "How many SKUs?", type: "text", required: true },
    {
      id: "dimensions",
      label: "What physical dimensions?",
      type: "text",
      required: true,
    },
    {
      id: "printingMethod",
      label: "What printing method?",
      type: "text",
      required: true,
    },
    {
      id: "hasDielines",
      label: "Do you already have dielines?",
      type: "yesno",
      required: true,
    },
  ],
};

export function getConditionalFields(projectTypes: string[]): ConditionalField[] {
  const seen = new Set<string>();
  const fields: ConditionalField[] = [];

  for (const type of projectTypes) {
    const group = CONDITIONAL_BY_TYPE[type];
    if (!group) continue;
    for (const field of group) {
      if (seen.has(field.id)) continue;
      seen.add(field.id);
      fields.push(field);
    }
  }

  return fields;
}
