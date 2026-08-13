import Link from "next/link";
import { searchProjects } from "@/lib/admin-data";
import { AdminPager } from "@/components/admin/pager";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusChip } from "@/components/ui/status-chip";
import { formatShortDate } from "@/lib/format";

export const metadata = {
  title: "Projects",
};

export default async function ProjectsPage({
  searchParams,
}: {
  searchParams: Promise<{ page?: string }>;
}) {
  const params = await searchParams;
  const { rows, total, page, pageSize } = await searchProjects({
    archived: "all",
    page: params.page,
  });

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <header>
        <h1 className="bk-page-title">Projects</h1>
        <p className="bk-support mt-2">
          Every inquiry becomes a project record you can track over time.
        </p>
      </header>

      {!rows.length ? (
        <EmptyState
          title="No projects yet"
          description="Submitted inquiries create project records automatically."
        />
      ) : (
        <div className="bk-card overflow-hidden p-0">
          <ul className="divide-y divide-[var(--bk-hairline)]">
            {rows.map((row) => (
              <li key={row.id}>
                <Link
                  href={`/admin/projects/${row.id}`}
                  className="grid gap-2 px-6 py-5 transition-colors hover:bg-[var(--bk-tile)] md:grid-cols-[1.2fr_1fr_auto] md:items-center"
                >
                  <div>
                    <p className="font-semibold">{row.title}</p>
                    <p className="bk-meta">{row.company}</p>
                  </div>
                  <p className="bk-meta">{formatShortDate(row.createdAt)}</p>
                  <StatusChip status={row.status} />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}

      <AdminPager
        page={page}
        pageSize={pageSize}
        total={total}
        basePath="/admin/projects"
      />
    </div>
  );
}
