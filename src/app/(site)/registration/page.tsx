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
    <main className="public-theme public-page min-h-screen px-3 py-8 sm:px-5 sm:py-10 md:px-6 lg:px-8 lg:py-14">
      <div className="mx-auto grid w-full max-w-7xl grid-cols-1 items-start gap-5 sm:gap-7 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-8 xl:gap-10">
        <div className="w-full min-w-0 lg:sticky lg:top-8">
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

        <div className="w-full min-w-0">
          <RegistrationForm
            accessToken={accessToken}
            campaignType={campaign.type}
          />
        </div>
      </div>
    </main>
  );
}
