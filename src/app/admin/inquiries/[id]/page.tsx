import Link from "next/link";
import { notFound } from "next/navigation";
import { getProjectDetail } from "@/lib/admin-data";
import { NotesPanel } from "@/components/admin/notes-panel";
import { StatusForm } from "@/components/admin/status-form";
import { Button } from "@/components/ui/button";
import { StatusChip } from "@/components/ui/status-chip";
import { CONDITIONAL_BY_TYPE } from "@/lib/questionnaire/conditional";
import { formatBytes, formatDate } from "@/lib/format";

const CONDITIONAL_LABELS = Object.values(CONDITIONAL_BY_TYPE)
  .flat()
  .reduce<Record<string, string>>((acc, field) => {
    acc[field.id] = field.label;
    return acc;
  }, {});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getProjectDetail(id);
  return {
    title: detail ? detail.project.company : "Inquiry",
  };
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="bk-card flex flex-col gap-3">
      <h2 className="bk-card-title uppercase tracking-[0.06em] text-[var(--bk-ink-2)]">
        {title}
      </h2>
      <div className="flex flex-col gap-2 text-[15px] leading-relaxed">
        {children}
      </div>
    </section>
  );
}

function Line({ label, value }: { label: string; value?: React.ReactNode }) {
  if (!value) return null;
  return (
    <div>
      <p className="bk-meta mb-1">{label}</p>
      <div className="whitespace-pre-wrap">{value}</div>
    </div>
  );
}

export default async function InquiryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getProjectDetail(id);
  if (!detail) notFound();

  const { project, questionnaire, files, notes } = detail;
  const responses = (questionnaire?.responses ?? {}) as Record<
    string,
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    any
  >;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
      <header className="flex flex-col gap-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <p className="bk-meta mb-2 font-mono">{project.inquiryId}</p>
            <h1 className="bk-page-title">{project.company}</h1>
            <p className="mt-2 text-[18px] text-[var(--bk-ink-2)]">
              {project.title}
            </p>
            <p className="bk-meta mt-3">
              Submitted {formatDate(project.createdAt)}
            </p>
          </div>
          <StatusChip status={project.status} />
        </div>
        <div className="flex flex-wrap gap-3">
          <Button asChild size="sm">
            <a href={`mailto:${project.email}`}>Contact Client</a>
          </Button>
          <Button asChild variant="secondary" size="sm">
            <Link href={`/admin/clients/${project.clientId}`}>View Client</Link>
          </Button>
        </div>
        <div className="max-w-xs">
          <StatusForm projectId={project.id} status={project.status} />
        </div>
      </header>

      <Section title="Contact">
        <Line label="Name" value={project.clientName} />
        <Line label="Email" value={project.email} />
        <Line label="Phone" value={project.phone || responses.about?.phone || responses.final?.phone} />
        <Line label="Company" value={project.company} />
        <Line label="Website" value={project.website} />
        <Line label="Social" value={project.social} />
        <Line
          label="Preferred contact"
          value={
            responses.about?.preferredContact === "Other"
              ? responses.about?.preferredContactOther
              : responses.about?.preferredContact
          }
        />
        <Line
          label="Preferred communication"
          value={responses.final?.communication}
        />
      </Section>

      <Section title="Business">
        <Line
          label="What they do"
          value={responses.business?.whatYouDo || responses.business?.businessDescription}
        />
        <Line
          label="Target audience"
          value={responses.business?.targetAudience}
        />
        <Line
          label="Differentiation"
          value={responses.business?.differentiation}
        />
      </Section>

      <Section title="Project">
        <Line
          label="Types"
          value={(project.projectTypes || []).join(", ")}
        />
        <Line
          label="Description"
          value={responses.project?.projectDescription}
        />
        <Line label="New or existing" value={responses.project?.newOrExisting} />
        <Line label="Why now" value={responses.project?.whyNow} />
        <Line
          label="Existing materials"
          value={(responses.project?.existingMaterials || []).join(", ")}
        />
        {responses.project?.conditional
          ? Object.entries(responses.project.conditional).map(([key, value]) => (
              <Line
                key={key}
                label={CONDITIONAL_LABELS[key] ?? key}
                value={String(value)}
              />
            ))
          : null}
      </Section>

      <Section title="Goals">
        <Line label="Primary goal" value={responses.goals?.primaryGoal} />
        <Line label="Success" value={responses.goals?.success} />
        <Line label="Problem" value={responses.goals?.problem} />
      </Section>

      <Section title="Creative Direction">
        <Line
          label="Styles"
          value={(responses.creative?.styles || []).join(", ")}
        />
        <Line label="Colors" value={responses.creative?.colors} />
        <Line
          label="Colors to avoid"
          value={responses.creative?.colorsToAvoid}
        />
        <Line
          label="Existing elements"
          value={responses.creative?.existingElements}
        />
        <Line label="Inspiration" value={responses.creative?.inspiration} />
        <Line
          label="Inspiration board"
          value={
            responses.creative?.inspirationBoardUrl ? (
              <a
                href={responses.creative.inspirationBoardUrl}
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                {responses.creative.inspirationBoardUrl}
              </a>
            ) : null
          }
        />
        <Line label="Dislikes" value={responses.creative?.dislikes} />
      </Section>

      <Section title="Deliverables">
        <Line
          label="Selected"
          value={(responses.deliverables?.deliverables || []).join(", ")}
        />
      </Section>

      <Section title="Timeline">
        <Line
          label="Ideal completion"
          value={
            responses.timeline?.idealCompletionDate
              ? formatDate(responses.timeline.idealCompletionDate)
              : null
          }
        />
        <Line label="Hard deadline" value={responses.timeline?.hardDeadline} />
        <Line
          label="Deadline context"
          value={responses.timeline?.deadlineContext}
        />
      </Section>

      <Section title="Budget">
        <Line label="Range" value={project.budgetRange} />
      </Section>

      <Section title="Final Details">
        <Line
          label="Decision maker"
          value={
            responses.final?.primaryDecisionMaker ||
            responses.about?.primaryDecisionMaker
          }
        />
        <Line
          label="Other decision makers"
          value={
            responses.final?.otherDecisionMakers ||
            responses.about?.otherDecisionMakers
          }
        />
        <Line
          label="Previous designer"
          value={responses.final?.previousDesigner}
        />
        <Line
          label="Previous experience"
          value={responses.final?.previousExperience}
        />
        <Line
          label="Anything else"
          value={responses.final?.additionalInfo}
        />
        <Line
          label="Referral"
          value={
            responses.final?.referral === "Other"
              ? responses.final?.referralOther
              : responses.final?.referral
          }
        />
      </Section>

      <Section title="Files">
        {!files.length ? (
          <p className="bk-support">No files uploaded.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {files.map((file) => (
              <li
                key={file.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-[14px] bg-[var(--bk-tile)] px-4 py-3"
              >
                <div>
                  <p className="font-semibold">{file.filename}</p>
                  <p className="bk-meta">
                    {file.category} · {formatBytes(file.fileSize)}
                  </p>
                </div>
                <Button asChild size="xs" variant="secondary">
                  <a href={`/api/files/${file.id}`} target="_blank" rel="noreferrer">
                    View / Download
                  </a>
                </Button>
              </li>
            ))}
          </ul>
        )}
      </Section>

      <NotesPanel projectId={project.id} notes={notes} />
    </div>
  );
}
