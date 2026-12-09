export function PageLoading() {
  return (
    <div role="status" aria-label="Memuat data" className="animate-pulse py-10">
      <div className="h-3 w-28 bg-surface" />
      <div className="mt-4 h-10 w-2/3 bg-surface" />
      <div className="mt-3 h-4 w-1/3 bg-surface" />
      <div className="mt-12 space-y-4">
        <div className="h-16 w-full bg-surface" />
        <div className="h-16 w-full bg-surface" />
        <div className="h-16 w-10/12 bg-surface" />
      </div>
      <span className="sr-only">Memuat data…</span>
    </div>
  );
}
