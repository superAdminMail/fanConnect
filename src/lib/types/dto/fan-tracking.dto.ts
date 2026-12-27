import type { CampaignSupportOptionsDTO } from "./campaign-support-payment.dto";

export type FanTrackingDTO = {
  referenceCode: string;
  status: string;
  winningStatus: string;
  submittedAt: string;
  updatedAt: string;
  reviewedAt: string | null;
  winningConfirmedAt: string | null;

  fan: {
    firstName: string;
    lastName: string;
  };

  campaign: {
    type: "GIVEAWAY" | "EVENT";
    title: string;
    description: string | null;
    coverImage: {
      url: string;
      name: string;
    } | null;
    event: {
      tourName: string | null;
      venue: string | null;
      city: string | null;
      state: string | null;
      country: string | null;
      startsAt: string | null;
      endsAt: string | null;
      timezone: string | null;
      support: CampaignSupportOptionsDTO;
    } | null;
  };

  statusHistory: {
    previousStatus: string | null;
    newStatus: string;
    note: string | null;
    createdAt: string;
  }[];

  stageProgress: {
    status: string;
    startedAt: string | null;
    completedAt: string | null;
    adminNotes: string | null;
    stage: {
      title: string;
      description: string | null;
      position: number;
    };
  }[];

  instructions: {
    id: string;
    title: string;
    description: string | null;
    details: string | null;
    status: string;
    issuedAt: string;
    settledAt: string | null;
  }[];

  prizes: {
    id: string;
    name: string;
    description: string | null;
    type: string;
    quantity: number;
    assignedAt: string;
    image: {
      url: string;
      name: string;
    } | null;
    fulfillment: {
      type: string;
      status: string;
      description: string | null;
      completedAt: string | null;
      delivery: {
        status: string;
        courierName: string | null;
        trackingNumber: string | null;
        trackingUrl: string | null;
        dispatchedAt: string | null;
        estimatedAt: string | null;
        deliveredAt: string | null;
        deliveryNotes: string | null;
        updates: {
          status: string;
          title: string | null;
          description: string | null;
          location: string | null;
          createdAt: string;
        }[];
      } | null;
    } | null;
  }[];
};
