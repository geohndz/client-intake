import { z } from "zod";
import {
  BUDGET_RANGES,
  COMM_METHODS,
  CONTACT_METHODS,
  EXISTING_MATERIALS,
  NEW_OR_EXISTING,
  PROJECT_TYPES,
  REFERRAL_SOURCES,
  STYLE_TAGS,
} from "@/lib/constants";

const DECISION_MAKER = ["Yes", "No", "I'm not sure yet"] as const;
const YES_NO = ["Yes", "No"] as const;
const HARD_DEADLINE = ["Yes", "No", "Not sure"] as const;

export const aboutSchema = z
  .object({
    fullName: z.string().trim().min(1, "Please enter your full name."),
    email: z.string().trim().email("Please enter a valid email address."),
    company: z
      .string()
      .trim()
      .min(1, "Please enter your company or organization."),
    website: z.string().trim().optional(),
    social: z.string().trim().optional(),
    phone: z.string().trim().optional(),
    preferredContact: z.enum(CONTACT_METHODS).optional(),
    preferredContactOther: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.website) {
      try {
        const candidate = data.website.includes("://")
          ? data.website
          : `https://${data.website}`;
        new URL(candidate);
      } catch {
        ctx.addIssue({
          code: "custom",
          path: ["website"],
          message: "Please enter a valid website URL.",
        });
      }
    }
    if (
      (data.preferredContact === "Phone" || data.preferredContact === "Text") &&
      !data.phone?.trim()
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["phone"],
        message: "Please enter a phone number so I can reach you.",
      });
    }
    if (
      data.preferredContact === "Other" &&
      !data.preferredContactOther?.trim()
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["preferredContactOther"],
        message: "Please specify your preferred contact method.",
      });
    }
  });

export const businessSchema = z.object({
  whatYouDo: z
    .string()
    .trim()
    .min(1, "Tell me what your business or organization does."),
  targetAudience: z
    .string()
    .trim()
    .min(1, "Please describe who you're trying to reach."),
  differentiation: z.string().trim().optional(),
  businessDescription: z.string().trim().optional(),
  competitors: z.string().trim().optional(),
});

export const projectSchema = z
  .object({
    projectTypes: z
      .array(z.enum(PROJECT_TYPES))
      .min(1, "Select at least one project type."),
    projectTypeOther: z.string().trim().optional(),
    projectDescription: z
      .string()
      .trim()
      .min(1, "Please tell me about the project."),
    newOrExisting: z.enum(NEW_OR_EXISTING, {
      error: "Please choose whether this is new or existing work.",
    }),
    whyNow: z.string().trim().optional(),
    existingMaterials: z.array(z.enum(EXISTING_MATERIALS)).default([]),
    existingMaterialsOther: z.string().trim().optional(),
    conditional: z.record(z.string(), z.string()).default({}),
  })
  .superRefine((data, ctx) => {
    if (data.projectTypes.includes("Other") && !data.projectTypeOther?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["projectTypeOther"],
        message: "Please describe the other project type.",
      });
    }
    if (
      data.existingMaterials.includes("Other") &&
      !data.existingMaterialsOther?.trim()
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["existingMaterialsOther"],
        message: "Please describe the other materials.",
      });
    }
  });

export const projectConversationSchema = z.object({
  business: businessSchema,
  project: projectSchema,
});

export const goalsSchema = z.object({
  primaryGoal: z
    .string()
    .trim()
    .min(1, "Please share the #1 thing you want this project to accomplish."),
  success: z.string().trim().optional(),
  problem: z.string().trim().optional(),
  desiredResponse: z.string().trim().optional(),
  metrics: z.string().trim().optional(),
});

export const creativeSchema = z.object({
  styles: z.array(z.enum(STYLE_TAGS)).default([]),
  colors: z.string().trim().optional(),
  colorsToAvoid: z.string().trim().optional(),
  existingElements: z.string().trim().optional(),
  inspiration: z.string().trim().optional(),
  inspirationBoardUrl: z.string().trim().optional(),
  dislikes: z.string().trim().optional(),
  inspirationFileIds: z.array(z.string()).default([]),
});

export const directionConversationSchema = z.object({
  goals: goalsSchema,
  creative: creativeSchema,
});

export const deliverablesSchema = z
  .object({
    deliverables: z
      .array(z.string())
      .min(1, "Select at least one deliverable."),
    deliverablesOther: z.string().trim().optional(),
    assetFileIds: z.array(z.string()).default([]),
  })
  .superRefine((data, ctx) => {
    if (
      data.deliverables.includes("Other") &&
      !data.deliverablesOther?.trim()
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["deliverablesOther"],
        message: "Please describe the other deliverable.",
      });
    }
  });

export const timelineSchema = z
  .object({
    idealCompletionDate: z.string().trim().optional(),
    hardDeadline: z.enum(HARD_DEADLINE, {
      error: "Please tell me if there's a hard deadline.",
    }),
    deadlineContext: z.string().trim().optional(),
    budgetRange: z.enum(BUDGET_RANGES, {
      error: "Please choose an approximate budget.",
    }),
  })
  .superRefine((data, ctx) => {
    if (data.hardDeadline === "Yes" && !data.deadlineContext?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["deadlineContext"],
        message: "Please share the deadline and what's happening then.",
      });
    }
  });

export const scopeConversationSchema = z.object({
  deliverables: deliverablesSchema,
  timeline: timelineSchema,
});

export const finalSchema = z
  .object({
    primaryDecisionMaker: z.enum(DECISION_MAKER, {
      error: "Please tell me who will be making decisions.",
    }),
    otherDecisionMakers: z.string().trim().optional(),
    previousDesigner: z.enum(YES_NO).optional(),
    previousExperience: z.string().trim().optional(),
    additionalInfo: z.string().trim().optional(),
    referral: z.enum(REFERRAL_SOURCES).optional(),
    referralOther: z.string().trim().optional(),
    communication: z.enum(COMM_METHODS).optional(),
    phone: z.string().trim().optional(),
  })
  .superRefine((data, ctx) => {
    if (
      data.primaryDecisionMaker === "No" &&
      !data.otherDecisionMakers?.trim()
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["otherDecisionMakers"],
        message: "Please share who else will be involved in approving the project.",
      });
    }
    if (data.previousDesigner === "Yes" && !data.previousExperience?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["previousExperience"],
        message:
          "Please share what worked well or didn't about that experience.",
      });
    }
    if (data.referral === "Other" && !data.referralOther?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["referralOther"],
        message: "Please tell me how you found me.",
      });
    }
  });

const pendingUploadSchema = z.object({
  id: z.string(),
  filename: z.string(),
  storagePath: z.string(),
  fileType: z.string(),
  fileSize: z.number(),
  category: z.enum(["inspiration", "asset"]),
});

export const questionnaireSchema = z.object({
  about: aboutSchema,
  business: businessSchema,
  project: projectSchema,
  goals: goalsSchema,
  creative: creativeSchema,
  deliverables: deliverablesSchema,
  timeline: timelineSchema,
  final: finalSchema,
  pendingUploads: z.array(pendingUploadSchema).default([]),
});

export type AboutData = z.infer<typeof aboutSchema>;
export type BusinessData = z.infer<typeof businessSchema>;
export type ProjectData = z.infer<typeof projectSchema>;
export type GoalsData = z.infer<typeof goalsSchema>;
export type CreativeData = z.infer<typeof creativeSchema>;
export type DeliverablesData = z.infer<typeof deliverablesSchema>;
export type TimelineData = z.infer<typeof timelineSchema>;
export type FinalData = z.infer<typeof finalSchema>;
export type QuestionnaireData = z.infer<typeof questionnaireSchema>;

export const emptyQuestionnaire = (): QuestionnaireData =>
  ({
    about: {
      fullName: "",
      email: "",
      company: "",
      website: "",
      social: "",
      phone: "",
      preferredContact: undefined,
      preferredContactOther: "",
    },
    business: {
      whatYouDo: "",
      targetAudience: "",
      differentiation: "",
      businessDescription: "",
      competitors: "",
    },
    project: {
      projectTypes: [],
      projectTypeOther: "",
      projectDescription: "",
      whyNow: "",
      existingMaterials: [],
      existingMaterialsOther: "",
      conditional: {},
    },
    goals: {
      primaryGoal: "",
      success: "",
      problem: "",
      desiredResponse: "",
      metrics: "",
    },
    creative: {
      styles: [],
      colors: "",
      colorsToAvoid: "",
      existingElements: "",
      inspiration: "",
      inspirationBoardUrl: "",
      dislikes: "",
      inspirationFileIds: [],
    },
    deliverables: {
      deliverables: [],
      deliverablesOther: "",
      assetFileIds: [],
    },
    timeline: {
      idealCompletionDate: "",
      deadlineContext: "",
    },
    final: {
      otherDecisionMakers: "",
      previousExperience: "",
      additionalInfo: "",
      referralOther: "",
      phone: "",
    },
    pendingUploads: [],
  }) as unknown as QuestionnaireData;
