import { Skeleton } from "@/src/components/ui/skeleton";

function Shimmer({ className }: { className?: string }) {
  return <Skeleton className={`skeleton-shimmer ${className ?? ""}`} />;
}

export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-muted/30">
      <header className="flex h-16 items-center justify-between border-b bg-background px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Shimmer className="size-9 rounded-lg" />
          <div className="space-y-2">
            <Shimmer className="h-3 w-32" />
            <Shimmer className="h-2.5 w-20" />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Shimmer className="hidden h-9 w-36 rounded-lg sm:block" />
          <Shimmer className="size-9 rounded-lg" />
          <Shimmer className="size-9 rounded-lg" />
        </div>
      </header>

      <div className="flex flex-col md:flex-row">
        <aside className="hidden w-64 shrink-0 space-y-6 border-r bg-background p-4 md:block">
          <Shimmer className="h-5 w-28" />
          {[1, 2, 3, 4].map((section) => (
            <div key={section} className="space-y-3">
              <Shimmer className="h-3 w-24" />
              {[1, 2, 3].map((item) => (
                <Shimmer key={item} className="h-10 w-full rounded-lg" />
              ))}
            </div>
          ))}
        </aside>

        <main className="min-w-0 flex-1 p-4 sm:p-6 lg:p-8">
          <div className="mx-auto max-w-7xl space-y-6">
            <div className="space-y-3">
              <Shimmer className="h-8 w-56 max-w-full" />
              <Shimmer className="h-4 w-80 max-w-full" />
            </div>

            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[1, 2, 3, 4].map((item) => (
                <div
                  key={item}
                  className="space-y-4 rounded-xl border bg-background p-5"
                >
                  <Shimmer className="h-4 w-28" />
                  <Shimmer className="h-8 w-20" />
                  <Shimmer className="h-3 w-36 max-w-full" />
                </div>
              ))}
            </div>

            <div className="space-y-5 rounded-xl border bg-background p-5">
              <Shimmer className="h-5 w-40" />
              {[1, 2, 3, 4].map((item) => (
                <div key={item} className="flex items-center gap-4">
                  <Shimmer className="size-10 shrink-0 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Shimmer className="h-3 w-1/3" />
                    <Shimmer className="h-3 w-2/3 max-w-full" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
