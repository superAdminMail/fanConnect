import { Skeleton } from "@/src/components/ui/skeleton";

function Shimmer({ className }: { className?: string }) {
  return (
    <Skeleton
      className={`relative overflow-hidden bg-muted before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.8s_ease-in-out_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent ${className ?? ""}`}
    />
  );
}

export default function TrackLoading() {
  return (
    <main className="flex min-h-[calc(100svh-4rem)] items-center justify-center bg-[#F7F8FC] px-5 py-12 sm:px-8">
      <section className="w-full max-w-xl space-y-8">
        <div className="space-y-3 text-center">
          <Shimmer className="mx-auto h-9 w-72 max-w-full" />
          <div className="space-y-2">
            <Shimmer className="mx-auto h-4 w-full max-w-md" />
            <Shimmer className="mx-auto h-4 w-5/6 max-w-sm" />
          </div>
        </div>

        <div className="space-y-5 rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
          <div className="space-y-2">
            <Shimmer className="h-4 w-32" />
            <Shimmer className="h-12 w-full rounded-lg" />
          </div>

          <Shimmer className="h-12 w-full rounded-lg" />
        </div>

        <div className="space-y-2">
          <Shimmer className="mx-auto h-4 w-4/5 max-w-sm" />
          <Shimmer className="mx-auto h-4 w-2/3 max-w-xs" />
        </div>
      </section>
    </main>
  );
}
