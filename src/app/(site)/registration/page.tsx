import { notFound } from "next/navigation";

import CampaignDisplayCard from "@/src/components/fan/campaign/CampaignDisplayCard";
import RegistrationForm from "@/src/components/fan/registration/RegistrationForm";
import {
  findCampaignAccessByToken,
  getCampaignAccessStatus,
} from "@/src/lib/services/generate-campaign-access";

type RegistrationPageProps = {
  searchParams: Promise<{
    token?: string;
  }>;
};

export default async function RegistrationPage({
  searchParams,
}: RegistrationPageProps) {
  const { token } = await searchParams;

  if (!token?.trim()) notFound();

  const accessToken = token.trim();

  const access = await findCampaignAccessByToken(accessToken);
  if (!access || getCampaignAccessStatus(access) !== "ACTIVE") notFound();

  const campaign = access.campaign;

  return (
    <main className="public-theme public-page min-h-screen px-4 py-10 sm:px-6 lg:py-16">
      <div className="mx-auto grid max-w-6xl items-start gap-8 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="lg:sticky lg:top-8">
          <CampaignDisplayCard
            title={campaign.title}
            type={campaign.type}
            description={campaign.description}
            coverImageUrl={campaign.coverImageFileAsset?.url}
            startsAt={campaign.startsAt}
            endsAt={campaign.endsAt}
            eventStartsAt={campaign.campaignEventDetails?.eventStartsAt}
            eventEndsAt={campaign.campaignEventDetails?.eventEndsAt}
          />
        </div>

        <RegistrationForm
          accessToken={accessToken}
          campaignType={campaign.type}
        />
      </div>
    </main>
  );
}
