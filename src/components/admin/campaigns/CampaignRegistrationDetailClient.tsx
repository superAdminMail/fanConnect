"use client";

import type { AdminCampaignRegistrationDetailDTO } from "@/src/lib/types/dto/admin-campaign-registration-detail.dto";
import { RegistrationDetailHeader } from "./registration-detail/RegistrationDetailHeader";
import { RegistrationSummaryCards } from "./registration-detail/RegistrationSummaryCards";
import { CampaignInformationCard } from "./registration-detail/CampaignInformationCard";
import { FanInformationCard } from "./registration-detail/FanInformationCard";
import { DeliveryAddressCard } from "./registration-detail/DeliveryAddressCard";
import { RegistrationReviewCard } from "./registration-detail/RegistrationReviewCard";
import { RegistrationHistoryCard } from "./registration-detail/RegistrationHistoryCard";
import { FormResponsesCard } from "./registration-detail/FormResponsesCard";
import { InstructionsCard } from "./registration-detail/InstructionsCard";
import { ProgressStagesCard } from "./registration-detail/ProgressStagesCard";
import { GiveawayPrizesCard } from "./registration-detail/GiveawayPrizesCard";
import { SupportPaymentHistoryCard } from "./registration-detail/SupportPaymentHistoryCard";
import { UploadedFilesCard } from "./registration-detail/UploadedFilesCard";

type CampaignRegistrationDetailClientProps = {
  campaignId: string;
  registrationId: string;
  initialData: AdminCampaignRegistrationDetailDTO;
};

export function CampaignRegistrationDetailClient({
  campaignId,
  registrationId,
  initialData,
}: CampaignRegistrationDetailClientProps) {
  const isGiveaway = initialData.campaign.type === "GIVEAWAY";
  const isEvent = initialData.campaign.type === "EVENT";

  return (
    <div className="space-y-6">
      <RegistrationDetailHeader
        campaignId={campaignId}
        registration={initialData}
      />

      <RegistrationSummaryCards registration={initialData} />

      <div className="grid gap-6 lg:grid-cols-2">
        <CampaignInformationCard campaign={initialData.campaign} />
        <FanInformationCard fan={initialData.fan} />
      </div>

      <InstructionsCard
        campaignId={campaignId}
        submissionId={registrationId}
        instructions={initialData.instructions}
      />

      {isGiveaway && (
        <>
          <DeliveryAddressCard address={initialData.deliveryAddress} />

          <RegistrationReviewCard registration={initialData} />

          <ProgressStagesCard
            registrationId={registrationId}
            stages={initialData.stages}
          />

          <GiveawayPrizesCard prizes={initialData.prizes} />
        </>
      )}

      {isEvent && (
        <>
          <RegistrationReviewCard registration={initialData} />

          <SupportPaymentHistoryCard payments={initialData.supportPayments} />
        </>
      )}

      <FormResponsesCard responses={initialData.formResponses} />

      <RegistrationHistoryCard history={initialData.statusHistory} />

      <UploadedFilesCard files={initialData.files} />
    </div>
  );
}
