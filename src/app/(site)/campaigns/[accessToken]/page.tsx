import { notFound } from "next/navigation";
import { ArrowRight, CalendarDays, Gift } from "lucide-react";
import Link from "next/link";

import {
  findCampaignAccessByToken,
  getCampaignAccessStatus,
} from "@/src/lib/services/generate-campaign-access";
import CampaignDisplayCard from "@/src/components/fan/campaign/CampaignDisplayCard";

type CampaignPageProps = {
  params: Promise<{
    accessToken: string;
  }>;
};

export default async function CampaignPage({ params }: CampaignPageProps) {
  const { accessToken } = await params;
  const access = await findCampaignAccessByToken(accessToken);

  if (!access || getCampaignAccessStatus(access) !== "ACTIVE") notFound();
  const campaign = access.campaign;

  const registrationUrl = `/registration?token=${encodeURIComponent(accessToken)}`;

  return (
    <main className="min-h-screen bg-background px-4 py-10 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          {campaign.type === "GIVEAWAY" ? (
            <>
              <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600">
                <Gift className="size-7" />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-amber-600">
                A special giveaway awaits
              </p>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Your chance to win something amazing!
              </h1>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-muted-foreground sm:text-base">
                You're invited to enter this exclusive giveaway. Take a look at
                the details and complete your registration for a chance to be
                selected.
              </p>
            </>
          ) : (
            <>
              <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <CalendarDays className="size-7" />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-primary">
                You're invited
              </p>

              <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Be part of the experience.
              </h1>

              <p className="mx-auto mt-4 max-w-lg text-sm leading-7 text-muted-foreground sm:text-base">
                Something special is happening, and we'd love you to be part of
                it. Explore the event details and register to join us.
              </p>
            </>
          )}
        </div>

        <div className="mx-auto max-w-2xl">
          <CampaignDisplayCard
            title={campaign.title}
            type={campaign.type}
            description={campaign.description}
            coverImageUrl={campaign.coverImageFileAsset?.url}
            eventStartsAt={campaign.campaignEventDetails?.eventStartsAt}
            eventEndsAt={campaign.campaignEventDetails?.eventEndsAt}
            startsAt={campaign.startsAt}
            endsAt={campaign.endsAt}
          />

          <div className="mt-6 rounded-2xl border bg-card p-5 text-center shadow-sm sm:p-7">
            <h2 className="text-lg font-bold">
              {campaign.type === "GIVEAWAY"
                ? "Ready to enter?"
                : "Ready to join us?"}
            </h2>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {campaign.type === "GIVEAWAY"
                ? "Complete your registration for a chance to win."
                : "Complete your registration and be part of this experience."}
            </p>

            <Link
              href={registrationUrl}
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              {campaign.type === "GIVEAWAY"
                ? "Enter giveaway"
                : "Register for event"}
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
