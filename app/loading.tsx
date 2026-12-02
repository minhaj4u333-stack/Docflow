export default function Loading() {
  return (
    <div className="min-h-screen bg-slate-50 p-4 sm:p-8" aria-label="Loading DocFlow" aria-busy="true">
      <div className="mx-auto max-w-7xl animate-pulse space-y-6">
        <div className="h-16 rounded-2xl bg-white shadow-sm" />
        <div className="space-y-2"><div className="h-7 w-56 rounded bg-slate-200" /><div className="h-4 w-80 max-w-full rounded bg-slate-200" /></div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => <div key={index} className="h-28 rounded-2xl bg-white shadow-sm" />)}
        </div>
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="h-80 rounded-2xl bg-white shadow-sm" />
          <div className="h-80 rounded-2xl bg-white shadow-sm" />
        </div>
      </div>
    </div>
  );
}
