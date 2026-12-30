import ReferenceLookupForm from "@/src/components/fan/reference/ReferenceLookupForm";
import GetInTouchSection from "@/src/components/fan/reference/GetInTouchSection";
import { getPublicSiteConfigurations } from "@/src/lib/services/site-configurations/get-public-site-configurations";

export default async function TrackPage() {
  const siteConfig = await getPublicSiteConfigurations();

  return (
    <main className="public-theme public-page flex flex-1 items-center justify-center px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
      <section className="mx-auto w-full max-w-xl space-y-7 sm:space-y-9">
        <div className="space-y-3 text-center sm:space-y-4">
          <h1 className="public-heading text-2xl font-bold tracking-tight sm:text-3xl md:text-4xl">
            Track your registration
          </h1>

          <p className="public-description mx-auto max-w-md text-sm leading-6 sm:text-base sm:leading-7">
            Already registered for a campaign? Enter your reference number below
            to check your registration status, progress, and updates.
          </p>
        </div>

        <div className="rounded-2xl border border-[#C8C0B0] bg-white p-4 shadow-sm sm:p-6 md:p-8">
          <ReferenceLookupForm />
        </div>

        <div className="space-y-5 text-center">
          <GetInTouchSection
            supportEmail={siteConfig.supportEmail}
            supportPhone={siteConfig.supportPhone}
          />

          <p className="public-description mx-auto max-w-md text-xs leading-6 sm:text-sm">
            Haven&apos;t registered yet? Open a campaign registration link
            shared with you to get started.
          </p>
        </div>
      </section>
    </main>
  );
}
