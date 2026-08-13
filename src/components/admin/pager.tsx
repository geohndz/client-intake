import Link from "next/link";

export function AdminPager({
  page,
  pageSize,
  total,
  basePath,
  params,
}: {
  page: number;
  pageSize: number;
  total: number;
  basePath: string;
  params?: Record<string, string | undefined>;
}) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  if (pages <= 1) {
    return (
      <p className="bk-meta">
        {total} {total === 1 ? "result" : "results"}
      </p>
    );
  }

  function href(nextPage: number) {
    const search = new URLSearchParams();
    for (const [key, value] of Object.entries(params ?? {})) {
      if (value && key !== "page") search.set(key, value);
    }
    if (nextPage > 1) search.set("page", String(nextPage));
    const query = search.toString();
    return query ? `${basePath}?${query}` : basePath;
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="bk-meta">
        {total} {total === 1 ? "result" : "results"} · page {page} of {pages}
      </p>
      <div className="flex gap-2">
        {page > 1 ? (
          <Link
            href={href(page - 1)}
            className="rounded-[var(--bk-radius-pill)] bg-[var(--bk-tile)] px-4 py-2 text-sm font-semibold"
          >
            Previous
          </Link>
        ) : null}
        {page < pages ? (
          <Link
            href={href(page + 1)}
            className="rounded-[var(--bk-radius-pill)] bg-[var(--bk-ink)] px-4 py-2 text-sm font-semibold text-white"
          >
            Next
          </Link>
        ) : null}
      </div>
    </div>
  );
}
