export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[var(--bk-field)] px-5">
      <div className="bk-card max-w-md">
        <h1 className="bk-page-title mb-3">Page not found</h1>
        <p className="bk-support mb-6">
          That page doesn&apos;t exist. Head back to the project inquiry.
        </p>
        <a
          href="/"
          className="inline-flex h-[54px] items-center rounded-[var(--bk-radius-pill)] bg-[var(--bk-ink)] px-7 text-[15px] font-semibold text-white"
        >
          Back home
        </a>
      </div>
    </div>
  );
}
