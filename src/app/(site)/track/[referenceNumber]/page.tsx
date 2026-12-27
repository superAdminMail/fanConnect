import { notFound } from "next/navigation";

import { getFanTrackingByReference } from "@/src/lib/services/fan-tracking";
import FanTrackingView from "@/src/components/fan/tracking/FanTrackingView";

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

  return <FanTrackingView submission={submission} />;
}
