export default function DashboardLoading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className="space-y-6"
    >
      <span className="sr-only">Loading your workspace</span>
      <div className="surface-card animate-pulse space-y-4 p-6 sm:p-8">
        <div className="bg-muted h-3 w-36 rounded-full" />
        <div className="bg-muted h-9 w-3/4 max-w-xl rounded-xl" />
        <div className="bg-muted h-4 w-full max-w-2xl rounded-full" />
        <div className="bg-muted h-11 w-full max-w-xl rounded-xl" />
      </div>
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {Array.from({ length: 4 }, (_, index) => (
          <div key={index} className="surface-card animate-pulse space-y-4 p-5">
            <div className="bg-muted size-10 rounded-xl" />
            <div className="bg-muted h-3 w-2/3 rounded-full" />
            <div className="bg-muted h-8 w-1/3 rounded-lg" />
          </div>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {Array.from({ length: 3 }, (_, index) => (
          <div key={index} className="surface-card animate-pulse space-y-4 p-5">
            <div className="flex items-center gap-3">
              <div className="bg-muted size-10 rounded-xl" />
              <div className="flex-1 space-y-2">
                <div className="bg-muted h-4 w-3/4 rounded-full" />
                <div className="bg-muted h-3 w-1/2 rounded-full" />
              </div>
            </div>
            <div className="bg-muted h-20 rounded-xl" />
          </div>
        ))}
      </div>
    </div>
  );
}
