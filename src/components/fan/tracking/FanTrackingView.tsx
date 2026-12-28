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
    <main className="min-h-screen bg-[#F7F8FC] px-5 py-10 text-[#171827] sm:px-8">
      <div className="mx-auto max-w-4xl">
        <TrackingHeader
          firstName={submission.fan.firstName}
          referenceCode={submission.referenceCode}
          status={submission.status}
          isGiveaway={isGiveaway}
        />

        <div className="mt-6 overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-sm">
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

        {isGiveaway && (
          <InstructionsSection
            instructions={submission.instructions}
            referenceCode={submission.referenceCode}
          />
        )}

        {isGiveaway && submission.prizes.length > 0 && (
          <WinningPrizesSection prizes={submission.prizes} />
        )}

        <p className="mt-8 text-center text-xs leading-6 text-gray-400">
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
