"use client";

export default function ErrorPage({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[var(--bk-field)] px-5">
      <div className="bk-card max-w-md">
        <h1 className="bk-page-title mb-3">Something went wrong</h1>
        <p className="bk-support mb-6">
          Please try again. If this keeps happening, wait a moment and refresh.
        </p>
        <button
          type="button"
          onClick={reset}
          className="h-[54px] rounded-[var(--bk-radius-pill)] bg-[var(--bk-ink)] px-7 text-[15px] font-semibold text-white"
        >
          Try again
        </button>
      </div>
    </div>
  );
}
