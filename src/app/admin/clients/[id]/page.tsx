import Link from "next/link";
import { notFound } from "next/navigation";
import { getClientDetail } from "@/lib/admin-data";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusChip } from "@/components/ui/status-chip";
import { formatShortDate } from "@/lib/format";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getClientDetail(id);
  return { title: detail?.client.company ?? "Client" };
}

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const detail = await getClientDetail(id);
  if (!detail) notFound();

  const { client, projects } = detail;

  return (
    <div className="mx-auto flex w-full max-w-4xl flex-col gap-8">
      <header>
        <h1 className="bk-page-title">{client.company}</h1>
        <p className="mt-2 text-[18px] text-[var(--bk-ink-2)]">{client.name}</p>
      </header>

      <section className="bk-card grid gap-4 sm:grid-cols-2">
        <div>
          <p className="bk-meta mb-1">Email</p>
          <p>{client.email}</p>
        </div>
        <div>
          <p className="bk-meta mb-1">Phone</p>
          <p>{client.phone || "—"}</p>
        </div>
        <div>
          <p className="bk-meta mb-1">Website</p>
          <p>{client.website || "—"}</p>
        </div>
        <div>
          <p className="bk-meta mb-1">Social</p>
          <p>{client.social || "—"}</p>
        </div>
      </section>

      <section className="flex flex-col gap-4">
        <h2 className="bk-section-title">Projects</h2>
        {!projects.length ? (
          <EmptyState
            title="No projects"
            description="Projects linked to this client will appear here."
          />
        ) : (
          <div className="bk-card overflow-hidden p-0">
            <ul className="divide-y divide-[var(--bk-hairline)]">
              {projects.map((project) => (
                <li key={project.id}>
                  <Link
                    href={`/admin/inquiries/${project.id}`}
                    className="flex flex-wrap items-center justify-between gap-3 px-6 py-5 transition-colors hover:bg-[var(--bk-tile)]"
                  >
                    <div>
                      <p className="font-semibold">{project.title}</p>
                      <p className="bk-meta">
                        {formatShortDate(project.createdAt)} · {project.inquiryId}
                      </p>
                    </div>
                    <StatusChip status={project.status} />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </div>
  );
}
