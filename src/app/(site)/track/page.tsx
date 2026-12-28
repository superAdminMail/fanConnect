import ReferenceLookupForm from "@/src/components/fan/reference/ReferenceLookupForm";

export default function TrackPage() {
  return (
    <main className="flex min-h-[calc(100svh-4rem)] items-center justify-center bg-[#F7F8FC] px-5 py-12 text-[#171827] sm:px-8">
      <section className="w-full max-w-xl space-y-8">
        <div className="space-y-3 text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Track your registration
          </h1>

          <p className="mx-auto max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
            Already registered for a campaign? Enter your reference number below
            to check your registration status, progress, and updates.
          </p>
        </div>

        <ReferenceLookupForm />

        <p className="text-center text-sm text-muted-foreground">
          Haven&apos;t registered yet? Open a campaign registration link shared
          with you to get started.
        </p>
      </section>
    </main>
  );
}
