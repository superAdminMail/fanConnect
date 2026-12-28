import { notFound } from "next/navigation";

import { submitFanSupportReceiptAction } from "@/src/actions/fan/submitSupportReceipt";
import FanTrackingView from "@/src/components/fan/tracking/FanTrackingView";
import { getFanTrackingByReference } from "@/src/lib/services/fan/fan-tracking";

type PageProps = {
  params: Promise<{
    referenceNumber: string;
  }>;
};

export default async function TrackingPage({ params }: PageProps) {
  const { referenceNumber } = await params;

  const submission = await getFanTrackingByReference(referenceNumber);

  if (!submission) {
    notFound();
  }

  return (
    <FanTrackingView
      submission={submission}
      onSubmitReceipt={submitFanSupportReceiptAction.bind(null, {
        referenceCode: referenceNumber,
      })}
    />
  );
}
