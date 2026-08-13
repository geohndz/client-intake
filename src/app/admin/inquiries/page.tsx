import Link from "next/link";
import { searchProjects } from "@/lib/admin-data";
import { AutoSubmitForm } from "@/components/admin/auto-submit-form";
import { DeleteInquiryButton } from "@/components/admin/delete-inquiry-button";
import { AdminPager } from "@/components/admin/pager";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { StatusChip } from "@/components/ui/status-chip";
import {
  BUDGET_RANGES,
  INQUIRY_STATUSES,
  PROJECT_TYPES,
  STATUS_LABELS,
} from "@/lib/constants";
import { formatShortDate } from "@/lib/format";

export const metadata = {
  title: "Inquiries",
};

export default async function InquiriesPage({
  searchParams,
}: {
  searchParams: Promise<{
    q?: string;
    status?: string;
    budget?: string;
    projectType?: string;
    archived?: string;
    page?: string;
  }>;
}) {
  const params = await searchParams;
  const { rows, total, page, pageSize } = await searchProjects(params);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <header>
        <h1 className="bk-page-title">Inquiries</h1>
        <p className="bk-support mt-2">
          Search and filter project inquiries from the questionnaire.
        </p>
      </header>

      <AutoSubmitForm className="bk-card grid gap-3 md:grid-cols-2 xl:grid-cols-[1.4fr_1fr_1fr_1fr_1fr_auto]">
        <Input
          name="q"
          placeholder="Search client, company, email, project…"
          defaultValue={params.q ?? ""}
          aria-label="Search inquiries"
        />
        <select
          name="status"
          defaultValue={params.status ?? "all"}
          aria-label="Filter by status"
          className="h-[52px] rounded-[14px] bg-[var(--bk-tile)] px-4 text-[15px] font-medium"
        >
          <option value="all">All statuses</option>
          {INQUIRY_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
        <select
          name="projectType"
          defaultValue={params.projectType ?? "all"}
          aria-label="Filter by project type"
          className="h-[52px] rounded-[14px] bg-[var(--bk-tile)] px-4 text-[15px] font-medium"
        >
          <option value="all">All project types</option>
          {PROJECT_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
        <select
          name="budget"
          defaultValue={params.budget ?? "all"}
          aria-label="Filter by budget"
          className="h-[52px] rounded-[14px] bg-[var(--bk-tile)] px-4 text-[15px] font-medium"
        >
          <option value="all">All budgets</option>
          {BUDGET_RANGES.map((budget) => (
            <option key={budget} value={budget}>
              {budget}
            </option>
          ))}
        </select>
        <select
          name="archived"
          defaultValue={params.archived ?? "active"}
          aria-label="Filter archived"
          className="h-[52px] rounded-[14px] bg-[var(--bk-tile)] px-4 text-[15px] font-medium"
        >
          <option value="active">Active</option>
          <option value="archived">Archived</option>
          <option value="all">All</option>
        </select>
        <button
          type="submit"
          className="h-[52px] rounded-[var(--bk-radius-pill)] bg-[var(--bk-ink)] px-6 text-[15px] font-semibold text-white"
        >
          Filter
        </button>
      </AutoSubmitForm>

      {!rows.length ? (
        <EmptyState
          title="No inquiries match"
          description="Try adjusting your search or filters. New submissions will show up here automatically."
        />
      ) : (
        <div className="bk-card overflow-hidden p-0">
          <ul className="divide-y divide-[var(--bk-hairline)]">
            {rows.map((row) => (
              <li key={row.id} className="flex items-stretch">
                <Link
                  href={`/admin/inquiries/${row.id}`}
                  className="grid min-w-0 flex-1 gap-2 px-6 py-5 transition-colors hover:bg-[var(--bk-tile)] md:grid-cols-[1.2fr_1fr_0.8fr_0.8fr_auto] md:items-center"
                >
                  <div>
                    <p className="font-semibold">{row.company}</p>
                    <p className="bk-meta">{row.clientName}</p>
                  </div>
                  <p>{row.title}</p>
                  <p className="bk-meta">{row.budgetRange || "—"}</p>
                  <p className="bk-meta">{formatShortDate(row.createdAt)}</p>
                  <StatusChip status={row.status} />
                </Link>
                <div className="flex items-center border-l border-[var(--bk-hairline)] px-2">
                  <DeleteInquiryButton
                    projectId={row.id}
                    company={row.company}
                    inquiryId={row.inquiryId}
                    compact
                  />
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <AdminPager
        page={page}
        pageSize={pageSize}
        total={total}
        basePath="/admin/inquiries"
        params={params}
      />
    </div>
  );
}
