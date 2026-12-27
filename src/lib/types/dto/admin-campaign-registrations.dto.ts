export type AdminCampaignRegistrationDTO = {
  id: string;
  referenceCode: string;
  submittedAt: string;
  status: "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";
  winningStatus: "PENDING" | "WON" | "NOT_SELECTED";
  fan: {
    id: string;
    firstName: string;
    lastName: string;
    email: string | null;
    phone: string | null;
  };
  supportPayment: {
    status: "PENDING" | "APPROVED" | "REJECTED";
    amount: string;
    currency: string;
    submittedAt: string;
  } | null;
};

export type AdminCampaignRegistrationStatsDTO = {
  total: number;
  pending: number;
  underReview: number;
  approved: number;
  rejected: number;
  winners: number;
  supportPaymentsPending: number;
  supportPaymentsApproved: number;
  supportPaymentsRejected: number;
};

export type AdminCampaignRegistrationsDTO = {
  campaign: {
    id: string;
    title: string;
    type: "GIVEAWAY" | "EVENT";
  };
  stats: AdminCampaignRegistrationStatsDTO;
  registrations: AdminCampaignRegistrationDTO[];
};
