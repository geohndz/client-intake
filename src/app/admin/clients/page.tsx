import Link from "next/link";
import { listClients } from "@/lib/admin-data";
import { AdminPager } from "@/components/admin/pager";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";

export const metadata = {
  title: "Clients",
};

export default async function ClientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const params = await searchParams;
  const { rows, total, page, pageSize } = await listClients(params);

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-8">
      <header>
        <h1 className="bk-page-title">Clients</h1>
        <p className="bk-support mt-2">
          Directory of people and organizations who&apos;ve reached out.
        </p>
      </header>

      <form className="bk-card flex flex-col gap-3 sm:flex-row">
        <Input
          name="q"
          placeholder="Search clients…"
          defaultValue={params.q ?? ""}
          className="flex-1"
        />
        <button
          type="submit"
          className="h-[52px] rounded-[var(--bk-radius-pill)] bg-[var(--bk-ink)] px-6 text-[15px] font-semibold text-white"
        >
          Search
        </button>
      </form>

      {!rows.length ? (
        <EmptyState
          title="No clients yet"
          description="Client records are created automatically when someone submits a project inquiry."
        />
      ) : (
        <div className="bk-card overflow-hidden p-0">
          <ul className="divide-y divide-[var(--bk-hairline)]">
            {rows.map((client) => (
              <li key={client.id}>
                <Link
                  href={`/admin/clients/${client.id}`}
                  className="grid gap-2 px-6 py-5 transition-colors hover:bg-[var(--bk-tile)] md:grid-cols-[1.2fr_1fr_auto] md:items-center"
                >
                  <div>
                    <p className="font-semibold">{client.company}</p>
                    <p className="bk-meta">{client.name}</p>
                  </div>
                  <p className="bk-meta">{client.email}</p>
                  <p className="bk-chip w-fit">
                    {client.projectCount}{" "}
                    {client.projectCount === 1 ? "Project" : "Projects"}
                  </p>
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
        basePath="/admin/clients"
        params={{ q: params.q }}
      />
    </div>
  );
}
