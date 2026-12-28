import { Skeleton } from "@/src/components/ui/skeleton";

function Shimmer({ className }: { className?: string }) {
  return (
    <Skeleton
      className={`relative overflow-hidden bg-muted before:absolute before:inset-0 before:-translate-x-full before:animate-[shimmer_1.8s_ease-in-out_infinite] before:bg-gradient-to-r before:from-transparent before:via-white/20 before:to-transparent ${className ?? ""}`}
    />
  );
}

function CampaignCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border bg-card">
      <Shimmer className="aspect-[16/9] w-full rounded-none" />

      <div className="space-y-5 p-6">
        <Shimmer className="h-6 w-32 rounded-full" />
        <Shimmer className="h-8 w-3/4" />
        <div className="space-y-2">
          <Shimmer className="h-4 w-full" />
          <Shimmer className="h-4 w-5/6" />
          <Shimmer className="h-4 w-2/3" />
        </div>

        <div className="space-y-3 border-t pt-5">
          <Shimmer className="h-5 w-36" />
          <Shimmer className="h-4 w-48" />
          <Shimmer className="h-4 w-48" />
        </div>
      </div>
    </div>
  );
}

function RegistrationFormSkeleton() {
  return (
    <div className="rounded-2xl border bg-card p-6 sm:p-8">
      <div className="mb-8 space-y-3">
        <Shimmer className="h-8 w-2/3" />
        <Shimmer className="h-4 w-full" />
        <Shimmer className="h-4 w-4/5" />
      </div>

      <div className="space-y-6">
        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Shimmer className="h-4 w-24" />
            <Shimmer className="h-11 w-full rounded-lg" />
          </div>
          <div className="space-y-2">
            <Shimmer className="h-4 w-24" />
            <Shimmer className="h-11 w-full rounded-lg" />
          </div>
        </div>

        {Array.from({ length: 5 }).map((_, index) => (
          <div key={index} className="space-y-2">
            <Shimmer className="h-4 w-28" />
            <Shimmer className="h-11 w-full rounded-lg" />
          </div>
        ))}

        <Shimmer className="h-12 w-full rounded-lg" />
      </div>
    </div>
  );
}

export default function RegistrationLoading() {
  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:px-6 lg:py-16">
      <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="lg:sticky lg:top-8">
          <CampaignCardSkeleton />
        </div>

        <RegistrationFormSkeleton />
      </div>
    </main>
  );
}
