import { Skeleton } from "@/src/components/ui/skeleton";

function Shimmer({ className }: { className?: string }) {
  return (
    <Skeleton
      className={`relative overflow-hidden bg-muted before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.8s_ease-in-out_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent ${className ?? ""}`}
    />
  );
}

export default function CampaignLoading() {
  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto mb-8 max-w-2xl space-y-3 text-center">
          <Shimmer className="mx-auto h-4 w-28" />
          <Shimmer className="mx-auto h-9 w-72 max-w-full sm:h-11" />
          <Shimmer className="mx-auto h-4 w-full max-w-md" />
          <Shimmer className="mx-auto h-4 w-3/4 max-w-sm" />
        </div>

        <div className="mx-auto max-w-2xl">
          <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
            <Shimmer className="aspect-[16/9] w-full rounded-none" />

            <div className="space-y-5 p-5 sm:p-6">
              <Shimmer className="h-4 w-36" />

              <div className="space-y-3">
                <Shimmer className="h-7 w-3/4" />
                <Shimmer className="h-4 w-full" />
                <Shimmer className="h-4 w-5/6" />
              </div>

              <div className="space-y-4 border-t pt-4">
                <Shimmer className="h-4 w-36" />

                <div className="flex flex-wrap gap-6">
                  <div className="space-y-2">
                    <Shimmer className="h-3 w-28" />
                    <Shimmer className="h-4 w-32" />
                  </div>

                  <div className="space-y-2">
                    <Shimmer className="h-3 w-28" />
                    <Shimmer className="h-4 w-32" />
                  </div>
                </div>

                <div className="space-y-3">
                  <Shimmer className="h-4 w-28" />

                  <div className="flex flex-wrap gap-6">
                    <div className="space-y-2">
                      <Shimmer className="h-3 w-24" />
                      <Shimmer className="h-4 w-32" />
                    </div>

                    <div className="space-y-2">
                      <Shimmer className="h-3 w-24" />
                      <Shimmer className="h-4 w-32" />
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 space-y-4 rounded-2xl border bg-card p-5 text-center shadow-sm sm:p-7">
            <Shimmer className="mx-auto h-6 w-48" />
            <Shimmer className="mx-auto h-4 w-64 max-w-full" />
            <Shimmer className="h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </main>
  );
}
