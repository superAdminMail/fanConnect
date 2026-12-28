import { Skeleton } from "@/src/components/ui/skeleton";

function Shimmer({ className }: { className?: string }) {
  return (
    <Skeleton
      className={`relative overflow-hidden bg-muted before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.8s_ease-in-out_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent ${className ?? ""}`}
    />
  );
}

function SectionSkeleton() {
  return (
    <div className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6">
      <Shimmer className="h-6 w-44" />
      <div className="space-y-3">
        <Shimmer className="h-4 w-full" />
        <Shimmer className="h-4 w-5/6" />
        <Shimmer className="h-4 w-2/3" />
      </div>
    </div>
  );
}

export default function TrackingLoading() {
  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:px-6 lg:py-14">
      <div className="mx-auto max-w-5xl space-y-8">
        <div className="space-y-4">
          <Shimmer className="h-4 w-32" />
          <Shimmer className="h-9 w-72 max-w-full" />
          <Shimmer className="h-4 w-64 max-w-full" />
        </div>

        <div className="rounded-2xl border bg-card p-5 sm:p-7">
          <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
            <div className="space-y-3">
              <Shimmer className="h-4 w-28" />
              <Shimmer className="h-7 w-56 max-w-full" />
              <Shimmer className="h-4 w-40" />
            </div>
            <Shimmer className="h-8 w-32 rounded-full" />
          </div>
        </div>

        <SectionSkeleton />

        <div className="space-y-4 rounded-2xl border bg-card p-5 sm:p-6">
          <Shimmer className="h-6 w-48" />
          <div className="space-y-6">
            {Array.from({ length: 4 }).map((_, index) => (
              <div key={index} className="flex gap-4">
                <Shimmer className="size-10 shrink-0 rounded-full" />
                <div className="flex-1 space-y-2 pt-1">
                  <Shimmer className="h-4 w-40" />
                  <Shimmer className="h-4 w-full max-w-md" />
                </div>
              </div>
            ))}
          </div>
        </div>

        <SectionSkeleton />
        <SectionSkeleton />
      </div>
    </main>
  );
}
