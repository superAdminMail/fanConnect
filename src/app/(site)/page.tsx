import ReferenceLookupForm from "@/src/components/fan/reference/ReferenceLookupForm";

export default function HomePage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#F7F8FC] px-5 py-12 text-[#171827] sm:px-8">
      <section className="w-full max-w-xl space-y-8">
        <div className="space-y-3 text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Welcome!
          </h1>

          <p className="mx-auto max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
            Already registered for a campaign? Enter your reference number below
            to check your registration status and updates.
          </p>
        </div>

        <ReferenceLookupForm />

        <p className="text-center text-sm text-muted-foreground">
          Looking to participate in a campaign? Open the registration link
          shared with you to get started.
        </p>
      </section>
    </main>
  );
}
