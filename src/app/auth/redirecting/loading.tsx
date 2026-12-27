import { Loader2 } from "lucide-react";

export default function RedirectingLoading() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 px-4">
      <div className="flex flex-col items-center gap-4 text-center">
        <div className="flex size-14 items-center justify-center rounded-full bg-primary/10">
          <Loader2 className="size-7 animate-spin text-primary" />
        </div>

        <div className="space-y-2">
          <h1 className="text-lg font-semibold">Please wait...</h1>

          <p className="text-sm text-muted-foreground">
            We're preparing your account.
          </p>
        </div>
      </div>
    </main>
  );
}
