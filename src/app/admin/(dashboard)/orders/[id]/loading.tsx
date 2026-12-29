export default function OrderDetailLoading() {
  return (
    <div role="status" aria-busy="true" aria-label="Loading order details" className="max-w-3xl p-4 sm:p-6 lg:p-8">
      <span className="sr-only">Loading order details...</span>
      <div aria-hidden="true" className="motion-safe:animate-pulse">
        <div className="mb-8 flex items-center gap-4">
          <div className="h-5 w-16 rounded bg-gray-800" />
          <div className="h-8 w-40 rounded bg-gray-800" />
          <div className="h-6 w-20 rounded bg-gray-800" />
        </div>
        <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
          {[0, 1].map((card) => (
            <div key={card} className="space-y-4 rounded border border-gray-800 bg-gray-900 p-5">
              <div className="h-3 w-28 rounded bg-gray-800" />
              <div className="h-4 w-3/4 rounded bg-gray-800" />
              <div className="h-4 w-1/2 rounded bg-gray-800" />
            </div>
          ))}
        </div>
        {[0, 1, 2].map((section) => (
          <div key={section} className="mb-6 space-y-4 rounded border border-gray-800 bg-gray-900 p-5">
            <div className="h-3 w-32 rounded bg-gray-800" />
            <div className="h-4 w-full rounded bg-gray-800" />
            <div className="h-4 w-2/3 rounded bg-gray-800" />
          </div>
        ))}
      </div>
    </div>
  );
}
