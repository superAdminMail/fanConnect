import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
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
        <div className="mx-auto mb-8 max-w-2xl text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-primary">
            You're invited
          </p>

          <h1 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">
            Be part of something special.
          </h1>

          <p className="mt-3 text-sm leading-7 text-muted-foreground sm:text-base">
            Explore the campaign details below and complete your registration to
            participate.
          </p>
        </div>

        <div className="mx-auto max-w-2xl">
          <CampaignDisplayCard
            title={campaign.title}
            type={campaign.type}
            description={campaign.description}
            coverImageUrl={campaign.coverImageFileAsset?.url}
            startsAt={campaign.startsAt}
            endsAt={campaign.endsAt}
          />

          <div className="mt-6 rounded-2xl border bg-card p-5 text-center shadow-sm sm:p-7">
            <h2 className="text-lg font-semibold">Ready to participate?</h2>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Continue to the registration form to submit your details.
            </p>

            <Link
              href={registrationUrl}
              className="mt-6 inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-6 text-sm font-semibold text-primary-foreground transition hover:opacity-90"
            >
              Continue to registration
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
