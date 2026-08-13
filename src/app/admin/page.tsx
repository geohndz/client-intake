import Link from "next/link";
import { getOverviewStats } from "@/lib/admin-data";
import { EmptyState } from "@/components/ui/empty-state";
import { StatusChip } from "@/components/ui/status-chip";
import { formatShortDate } from "@/lib/format";

export const metadata = {
  title: "Overview",
};

export default async function AdminOverviewPage() {
  const { counts, recent } = await getOverviewStats();

  const cards = [
    { label: "New Inquiries", value: counts.newInquiries },
    { label: "Active Projects", value: counts.activeProjects },
    { label: "Awaiting Response", value: counts.awaitingResponse },
    { label: "Completed", value: counts.completed },
  ];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-10">
      <header>
        <h1 className="bk-page-title">Overview</h1>
        <p className="bk-support mt-2">
          A calm snapshot of inquiries and active studio work.
        </p>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="bk-card">
            <p className="bk-meta uppercase tracking-[0.06em]">{card.label}</p>
            <p className="mt-3 text-[40px] font-semibold tracking-tight">
              {card.value}
            </p>
          </div>
        ))}
      </div>

      <section className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-3">
          <h2 className="bk-section-title">Recent Inquiries</h2>
          <Link
            href="/admin/inquiries"
            className="text-sm font-semibold text-[var(--bk-ink-2)] hover:text-[var(--bk-ink)]"
          >
            View all
          </Link>
        </div>

        {!recent.length ? (
          <EmptyState
            title="No new inquiries"
            description="When someone submits a project inquiry, it'll appear here."
          />
        ) : (
          <div className="bk-card overflow-hidden p-0">
            <ul className="divide-y divide-[var(--bk-hairline)]">
              {recent.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`/admin/inquiries/${item.id}`}
                    className="grid gap-2 px-6 py-5 transition-colors hover:bg-[var(--bk-tile)] md:grid-cols-[1.2fr_1fr_0.8fr_0.8fr_auto] md:items-center"
                  >
                    <div>
                      <p className="font-semibold">{item.company}</p>
                      <p className="bk-meta">{item.clientName}</p>
                    </div>
                    <p className="text-[15px]">{item.title}</p>
                    <p className="bk-meta">{item.budgetRange || "—"}</p>
                    <p className="bk-meta">{formatShortDate(item.createdAt)}</p>
                    <StatusChip status={item.status} />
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
