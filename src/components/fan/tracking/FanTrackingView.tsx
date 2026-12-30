"use client";

import { useState } from "react";
import type { FanTrackingDTO } from "@/src/lib/types/dto/fan-tracking.dto";
import CampaignOverview from "./CampaignOverview";
import EventDetailsSection from "./EventDetailsSection";
import EventSupportSection from "./EventSupportSection";
import ImagePreviewDialog from "./ImagePreviewDialog";
import InstructionsSection from "./InstructionsSection";
import RegistrationProgressSection from "./RegistrationProgressSection";
import type { SupportReceiptSubmission } from "./SupportReceiptDialog";
import { ImagePreview } from "./tracking-shared";
import TrackingHeader from "./TrackingHeader";
import WinningPrizesSection from "./WinningPrizesSection";

type FanTrackingViewProps = {
  submission: FanTrackingDTO;
  isSubmittingReceipt?: boolean;
  onSubmitReceipt: (data: SupportReceiptSubmission) => Promise<void>;
};

export default function FanTrackingView({
  submission,
  isSubmittingReceipt = false,
  onSubmitReceipt,
}: FanTrackingViewProps) {
  const [previewImage, setPreviewImage] = useState<ImagePreview | null>(null);

  const isGiveaway = submission.campaign.type === "GIVEAWAY";
  const event = submission.campaign.event;

  return (
    <main className="public-theme public-page min-h-screen px-3 py-20 sm:px-5 sm:py-24 lg:px-8 lg:py-28">
      <div className="mx-auto w-full max-w-5xl rounded-2xl border border-[#C8C0B0] bg-white px-4 py-5 shadow-sm sm:px-6 sm:py-7 md:px-8 md:py-8 lg:px-10">
        <TrackingHeader
          firstName={submission.fan.firstName}
          referenceCode={submission.referenceCode}
          status={submission.status}
          isGiveaway={isGiveaway}
        />

        <div className="public-surface mt-5 overflow-hidden rounded-xl border border-[#C8C0B0] shadow-sm sm:mt-7 sm:rounded-2xl">
          <CampaignOverview
            type={submission.campaign.type}
            title={submission.campaign.title}
            description={submission.campaign.description}
            submittedAt={submission.submittedAt}
            updatedAt={submission.updatedAt}
            coverImage={submission.campaign.coverImage}
          />
        </div>

        {event && !isGiveaway && (
          <EventDetailsSection
            event={event}
            campaignTitle={submission.campaign.title}
          />
        )}

        {!isGiveaway && event?.support.enabled && (
          <EventSupportSection
            support={event.support}
            status={submission.status}
            supportPayments={submission.supportPayments}
            paymentMethodAssignment={submission.paymentMethodAssignment}
            onPreview={setPreviewImage}
            onSubmitReceipt={onSubmitReceipt}
            isSubmittingReceipt={isSubmittingReceipt}
          />
        )}

        <RegistrationProgressSection
          stageProgress={submission.stageProgress}
          statusHistory={submission.statusHistory}
        />

        {submission.instructions.length > 0 && (
          <InstructionsSection
            instructions={submission.instructions}
            referenceCode={submission.referenceCode}
          />
        )}

        {isGiveaway && submission.prizes.length > 0 && (
          <WinningPrizesSection prizes={submission.prizes} />
        )}

        <p className="public-muted-secondary mx-auto mt-7 max-w-xl text-center text-xs leading-6 sm:mt-9 sm:text-sm">
          Your registration information is private. Keep your reference number
          safe so you can return to this page.
        </p>
      </div>

      <ImagePreviewDialog
        image={previewImage}
        onClose={() => setPreviewImage(null)}
      />
    </main>
  );
}
