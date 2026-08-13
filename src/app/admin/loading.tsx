export default function AdminLoading() {
  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div className="h-10 w-48 rounded-full bg-[var(--bk-tile-2)]" />
      <div className="h-5 w-80 rounded-full bg-[var(--bk-tile)]" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="bk-card h-28" />
        ))}
      </div>
      <div className="bk-card h-64" />
    </div>
  );
}
