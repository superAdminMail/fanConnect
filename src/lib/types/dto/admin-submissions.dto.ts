export type AdminSubmissionPrizeDTO = {
  id: string;
  name: string;
  description: string | null;
  type: "CAR" | "GIFT_BOX" | "CASH_GIFT" | "OTHER_PHYSICAL";
  quantity: number;
  images: {
    id: string;
    fileAssetId: string;
    url: string | null;
    name: string;
    position: number;
  }[];
  assignedAt: string;
};

export type AdminSubmissionDTO = {
  id: string;
  referenceCode: string;
  submittedAt: string;
  status: "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";
  winningStatus: "PENDING" | "WON" | "NOT_SELECTED";

  campaign: {
    id: string;
    title: string;
    type: "GIVEAWAY" | "EVENT";
  };

  fan: {
    id: string;
    firstName: string;
    lastName: string;
    email: string | null;
    phone: string | null;
  };

  prizes: AdminSubmissionPrizeDTO[];

  paymentMethodAssignment: {
    paymentMethod: "BANK_TRANSFER" | "CRYPTO";
    destinationName: string;
    assignedAt: string;
  } | null;

  supportPayment: {
    status: "PENDING" | "APPROVED" | "REJECTED";
    amount: string;
    currency: string;
    submittedAt: string;
  } | null;
};

export type AdminSubmissionsStatsDTO = {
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

export type AdminSubmissionsDTO = {
  stats: AdminSubmissionsStatsDTO;
  submissions: AdminSubmissionDTO[];
};
