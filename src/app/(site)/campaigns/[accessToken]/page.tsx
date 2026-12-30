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
    <main className="public-theme public-page min-h-screen px-4 py-10 sm:px-6 lg:py-16">
      <div className="mx-auto max-w-5xl">
        <div className="mx-auto mb-10 max-w-2xl text-center">
          {campaign.type === "GIVEAWAY" ? (
            <>
              <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-[#E8E3D7] text-[#1D2D50]">
                <Gift className="size-7" />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#817968]">
                A special giveaway awaits
              </p>

              <h1 className="public-heading mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Your chance to win something amazing!
              </h1>

              <p className="public-description mx-auto mt-4 max-w-lg text-sm leading-7 sm:text-base">
                You're invited to enter this exclusive giveaway. Take a look at
                the details and complete your registration for a chance to be
                selected.
              </p>
            </>
          ) : (
            <>
              <div className="mx-auto mb-4 flex size-14 items-center justify-center rounded-2xl bg-[#E8E3D7] text-[#1D2D50]">
                <CalendarDays className="size-7" />
              </div>

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#817968]">
                You're invited
              </p>

              <h1 className="public-heading mt-3 text-3xl font-extrabold tracking-tight sm:text-5xl">
                Be part of the experience.
              </h1>

              <p className="public-description mx-auto mt-4 max-w-lg text-sm leading-7 sm:text-base">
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

          <div className="public-card mt-6 p-5 text-center shadow-sm sm:p-7">
            <h2 className="public-heading text-lg font-bold">
              {campaign.type === "GIVEAWAY"
                ? "Ready to enter?"
                : "Ready to join us?"}
            </h2>

            <p className="public-description mt-2 text-sm leading-6">
              {campaign.type === "GIVEAWAY"
                ? "Complete your registration for a chance to win."
                : "Complete your registration and be part of this experience."}
            </p>

            <Link
              href={registrationUrl}
              className="public-button mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-6 text-sm font-semibold"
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
