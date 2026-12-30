import ReferenceLookupForm from "@/src/components/fan/reference/ReferenceLookupForm";
import GetInTouchSection from "@/src/components/fan/reference/GetInTouchSection";
import { getPublicSiteConfigurations } from "@/src/lib/services/site-configurations/get-public-site-configurations";

export default async function TrackPage() {
  const siteConfig = await getPublicSiteConfigurations();

  return (
    <main className="public-theme public-page flex flex-1 items-center justify-center px-5 py-10 sm:px-8">
      <section className="w-full max-w-xl space-y-8">
        <div className="space-y-3 text-center">
          <h1 className="public-heading text-3xl font-bold tracking-tight sm:text-4xl">
            Track your registration
          </h1>

          <p className="public-description mx-auto max-w-md text-sm leading-6 sm:text-base">
            Already registered for a campaign? Enter your reference number below
            to check your registration status, progress, and updates.
          </p>
        </div>

        <ReferenceLookupForm />

        <GetInTouchSection
          supportEmail={siteConfig.supportEmail}
          supportPhone={siteConfig.supportPhone}
        />

        <p className="public-description text-center text-sm">
          Haven&apos;t registered yet? Open a campaign registration link shared
          with you to get started.
        </p>
      </section>
    </main>
  );
}
