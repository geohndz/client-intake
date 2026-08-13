import Link from "next/link";
import { notFound } from "next/navigation";
import { Download } from "lucide-react";
import { getProjectDetail } from "@/lib/admin-data";
import { buildInquirySections } from "@/lib/inquiry-document";
import { DeleteInquiryButton } from "@/components/admin/delete-inquiry-button";
import { NotesPanel } from "@/components/admin/notes-panel";
import { StatusForm } from "@/components/admin/status-form";
import { Button } from "@/components/ui/button";
import { StatusChip } from "@/components/ui/status-chip";
import { formatBytes, formatDate } from "@/lib/format";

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
  const content =
    typeof value === "string" && /^https?:\/\//i.test(value) ? (
      <a
        href={value}
        target="_blank"
        rel="noreferrer"
        className="underline underline-offset-2"
      >
        {value}
      </a>
    ) : (
      value
    );

  return (
    <div>
      <p className="bk-meta mb-1">{label}</p>
      <div className="whitespace-pre-wrap">{content}</div>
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
  const sections = buildInquirySections({
    project,
    questionnaire,
    files,
    notes,
  }).filter(
    (section) => section.title !== "Files" && section.title !== "Internal Notes"
  );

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
          <Button asChild variant="secondary" size="sm">
            <a href={`/api/inquiries/${project.id}/pdf`}>
              <Download />
              Download PDF
            </a>
          </Button>
          <DeleteInquiryButton
            projectId={project.id}
            company={project.company}
            inquiryId={project.inquiryId}
          />
        </div>
        <div className="max-w-xs">
          <StatusForm projectId={project.id} status={project.status} />
        </div>
      </header>

      {sections.map((section) => (
        <Section key={section.title} title={section.title}>
          {section.lines.map((item) => (
            <Line key={item.label} label={item.label} value={item.value} />
          ))}
        </Section>
      ))}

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
