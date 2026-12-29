export function AdminListSkeleton({ title }: { title: string }) {
  return (
    <div role="status" aria-busy="true" aria-label={`Loading ${title}`} className="p-4 sm:p-6 lg:p-8">
      <span className="sr-only">Loading {title}...</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
          <div className="h-8 w-36 rounded bg-gray-800" />
          <div className="h-9 w-64 max-w-full rounded bg-gray-800" />
        </div>
        <div className="mb-6 flex gap-3 overflow-hidden border-b border-gray-800 pb-3">
          {[0, 1, 2, 3].map((item) => <div key={item} className="h-6 w-20 shrink-0 rounded bg-gray-800" />)}
        </div>
        <div className="overflow-hidden rounded border border-gray-800 bg-gray-900 p-4">
          {Array.from({ length: 7 }, (_, row) => (
            <div key={row} className="flex items-center gap-5 border-b border-gray-800 py-4 last:border-0">
              <div className="h-4 w-1/4 rounded bg-gray-800" />
              <div className="h-4 w-1/3 rounded bg-gray-800" />
              <div className="hidden h-4 w-1/4 rounded bg-gray-800 sm:block" />
              <div className="ml-auto h-4 w-12 rounded bg-gray-800" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
