import { STATUS_LABELS } from "@/lib/constants";
import { formatBytes, formatDate } from "@/lib/format";
import { CONDITIONAL_BY_TYPE } from "@/lib/questionnaire/conditional";

const CONDITIONAL_LABELS = Object.values(CONDITIONAL_BY_TYPE)
  .flat()
  .reduce<Record<string, string>>((acc, field) => {
    acc[field.id] = field.label;
    return acc;
  }, {});

export type InquiryLine = {
  label: string;
  value: string | null;
};

export type InquirySection = {
  title: string;
  lines: InquiryLine[];
};

type InquiryProject = {
  inquiryId: string;
  company: string;
  title: string;
  status: string;
  createdAt: Date | string;
  clientName: string;
  email: string;
  phone: string | null;
  website: string | null;
  social: string | null;
  projectTypes: string[] | null;
  budgetRange: string | null;
};

type InquiryFile = {
  filename: string;
  category: string;
  fileSize: number;
};

type InquiryNote = {
  content: string;
  createdAt: Date | string;
};

export type InquiryDocumentInput = {
  project: InquiryProject;
  questionnaire: { responses: Record<string, unknown> } | null;
  files: InquiryFile[];
  notes: InquiryNote[];
};

function asRecord(value: unknown): Record<string, unknown> {
  if (!value || typeof value !== "object" || Array.isArray(value)) return {};
  return value as Record<string, unknown>;
}

function formatValue(value: unknown): string | null {
  if (value == null || value === "") return null;
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) {
    const items = value
      .map((item) => formatValue(item))
      .filter((item): item is string => Boolean(item));
    return items.length ? items.join(", ") : null;
  }
  if (typeof value === "object") return null;
  const text = String(value).trim();
  return text || null;
}

function pick(...values: unknown[]) {
  for (const value of values) {
    const formatted = formatValue(value);
    if (formatted) return formatted;
  }
  return null;
}

function line(label: string, ...values: unknown[]): InquiryLine {
  return { label, value: pick(...values) };
}

export function buildInquirySections(
  input: InquiryDocumentInput
): InquirySection[] {
  const { project, questionnaire, files, notes } = input;
  const responses = asRecord(questionnaire?.responses);
  const about = asRecord(responses.about);
  const business = asRecord(responses.business);
  const projectAnswers = asRecord(responses.project);
  const goals = asRecord(responses.goals);
  const creative = asRecord(responses.creative);
  const deliverables = asRecord(responses.deliverables);
  const timeline = asRecord(responses.timeline);
  const final = asRecord(responses.final);
  const conditional = asRecord(projectAnswers.conditional);

  const sections: InquirySection[] = [
    {
      title: "Contact",
      lines: [
        line("Name", project.clientName),
        line("Email", project.email),
        line("Phone", project.phone, about.phone, final.phone),
        line("Company", project.company),
        line("Website", project.website),
        line("Social", project.social),
        line(
          "Preferred contact",
          about.preferredContact === "Other"
            ? about.preferredContactOther
            : about.preferredContact
        ),
        line("Preferred communication", final.communication),
      ],
    },
    {
      title: "Business",
      lines: [
        line("What they do", business.whatYouDo, business.businessDescription),
        line("Target audience", business.targetAudience),
        line("Differentiation", business.differentiation),
      ],
    },
    {
      title: "Project",
      lines: [
        line("Types", project.projectTypes),
        line("Description", projectAnswers.projectDescription),
        line("New or existing", projectAnswers.newOrExisting),
        line("Why now", projectAnswers.whyNow),
        line("Existing materials", projectAnswers.existingMaterials),
        ...Object.entries(conditional).map(([key, value]) =>
          line(CONDITIONAL_LABELS[key] ?? key, value)
        ),
      ],
    },
    {
      title: "Goals",
      lines: [
        line("Primary goal", goals.primaryGoal),
        line("Success", goals.success),
        line("Problem", goals.problem),
      ],
    },
    {
      title: "Creative Direction",
      lines: [
        line("Styles", creative.styles),
        line("Colors", creative.colors),
        line("Colors to avoid", creative.colorsToAvoid),
        line("Existing elements", creative.existingElements),
        line("Inspiration", creative.inspiration),
        line("Inspiration board", creative.inspirationBoardUrl),
        line("Dislikes", creative.dislikes),
      ],
    },
    {
      title: "Deliverables",
      lines: [line("Selected", deliverables.deliverables)],
    },
    {
      title: "Timeline",
      lines: [
        line(
          "Ideal completion",
          timeline.idealCompletionDate
            ? formatDate(String(timeline.idealCompletionDate))
            : null
        ),
        line("Hard deadline", timeline.hardDeadline),
        line("Deadline context", timeline.deadlineContext),
      ],
    },
    {
      title: "Budget",
      lines: [line("Range", project.budgetRange)],
    },
    {
      title: "Final Details",
      lines: [
        line(
          "Decision maker",
          final.primaryDecisionMaker,
          about.primaryDecisionMaker
        ),
        line(
          "Other decision makers",
          final.otherDecisionMakers,
          about.otherDecisionMakers
        ),
        line("Previous designer", final.previousDesigner),
        line("Previous experience", final.previousExperience),
        line("Anything else", final.additionalInfo),
        line(
          "Referral",
          final.referral === "Other" ? final.referralOther : final.referral
        ),
      ],
    },
    {
      title: "Files",
      lines: files.length
        ? files.map((file) =>
            line(
              file.filename,
              `${file.category} · ${formatBytes(file.fileSize)}`
            )
          )
        : [line("Uploads", "No files uploaded.")],
    },
  ];

  if (notes.length) {
    sections.push({
      title: "Internal Notes",
      lines: notes.map((note) =>
        line(formatDate(note.createdAt), note.content)
      ),
    });
  }

  return sections
    .map((section) => ({
      ...section,
      lines: section.lines.filter((item) => item.value),
    }))
    .filter((section) => section.lines.length);
}

export function inquiryPdfFilename(project: InquiryProject) {
  const slug = project.company
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 48);
  return `${project.inquiryId}${slug ? `-${slug}` : ""}.pdf`;
}

export function inquiryStatusLabel(status: string) {
  return STATUS_LABELS[status] ?? status;
}
