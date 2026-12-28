import { Loader2, Gift, Sparkles } from "lucide-react";

export default function RedirectingLoading() {
  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-background px-4">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -left-32 -top-32 size-80 rounded-full bg-primary/5 blur-[100px]" />
        <div className="absolute -bottom-32 -right-32 size-80 rounded-full bg-primary/5 blur-[100px]" />
      </div>

      <div className="relative flex w-full max-w-sm flex-col items-center text-center">
        <div className="relative mb-7">
          <div className="absolute inset-0 animate-ping rounded-3xl bg-primary/10 [animation-duration:2.5s]" />

          <div className="relative flex size-20 items-center justify-center rounded-3xl border border-primary/10 bg-primary/10 shadow-lg shadow-primary/5">
            <Gift className="size-9 text-primary" strokeWidth={1.7} />

            <span className="absolute -right-1 -top-1 flex size-6 items-center justify-center rounded-full border-4 border-background bg-primary text-primary-foreground">
              <Sparkles className="size-3" />
            </span>
          </div>
        </div>

        <h1 className="text-2xl font-bold tracking-tight">
          Please wait<span className="text-primary">.</span>
          <span className="text-primary">.</span>
          <span className="text-primary">.</span>
        </h1>

        <p className="mt-2 max-w-[280px] text-sm leading-6 text-muted-foreground">
          We're getting your FanConnect experience ready and redirecting you to
          your destination.
        </p>

        <div className="mt-8 flex items-center gap-3 rounded-full border bg-card px-5 py-3 shadow-sm">
          <Loader2 className="size-4 animate-spin text-primary" />

          <span className="text-xs font-medium text-muted-foreground">
            Preparing your account...
          </span>
        </div>

        <p className="mt-10 text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground/50">
          Connect · Engage · Celebrate
        </p>
      </div>
    </main>
  );
}
