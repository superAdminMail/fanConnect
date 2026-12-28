import type { CampaignSupportOptionsDTO } from "./campaign-support-payment.dto";

export type FanTrackingPaymentMethodAssignmentDTO =
  | {
      paymentMethod: "BANK_TRANSFER";
      assignedAt: string;
      bankAccount: {
        displayName: string;
        bankName: string;
        accountName: string;
        accountNumber: string;
        currency: string;
        country: string | null;
        accountType: string | null;
        routingNumber: string | null;
        swiftCode: string | null;
        iban: string | null;
        sortCode: string | null;
        bankCode: string | null;
        branchCode: string | null;
        branchName: string | null;
        bankAddress: string | null;
        beneficiaryAddress: string | null;
        intermediaryBankName: string | null;
        intermediaryBankSwiftCode: string | null;
        intermediaryBankAccountNumber: string | null;
        instructions: string | null;
      };
      cryptoWallet: null;
    }
  | {
      paymentMethod: "CRYPTO";
      assignedAt: string;
      bankAccount: null;
      cryptoWallet: {
        displayName: string;
        coinName: string;
        coinSymbol: string;
        network: string;
        walletAddress: string;
        qrCode: {
          url: string;
          name: string;
        } | null;
        instructions: string | null;
      };
    }
  | null;

export type FanInstructionAttachmentDTO = {
  id: string;
  url: string | null;
  name: string;
  mimeType: string;
  size: number;
};

export type FanInstructionResponseDTO = {
  id: string;
  message: string | null;
  status: "SUBMITTED" | "ACCEPTED" | "ACTION_REQUIRED";
  adminFeedback: string | null;
  submittedAt: string;
  reviewedAt: string | null;
  attachments: FanInstructionAttachmentDTO[];
};

export type FanTrackingInstructionDTO = {
  id: string;
  title: string;
  description: string | null;
  details: string | null;
  mode: "INFORMATIONAL" | "REQUIRES_RESPONSE";
  responseType: "TEXT" | "FILE" | "TEXT_AND_FILE" | null;
  status:
    | "PENDING"
    | "SUBMITTED"
    | "UNDER_REVIEW"
    | "ACTION_REQUIRED"
    | "SETTLED"
    | "CANCELLED"
    | null;
  dueAt: string | null;
  issuedAt: string;
  settledAt: string | null;
  attachments: FanInstructionAttachmentDTO[];
  responses: FanInstructionResponseDTO[];
};

export type FanTrackingDTO = {
  referenceCode: string;
  status: string;
  winningStatus: string;
  submittedAt: string;
  updatedAt: string;
  reviewedAt: string | null;
  winningConfirmedAt: string | null;

  paymentMethodAssignment: FanTrackingPaymentMethodAssignmentDTO;

  supportPayments: {
    id: string;
    amount: string;
    currency: string;
    status: string;
    submittedAt: string;
    reviewedAt: string | null;
  }[];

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

  instructions: FanTrackingInstructionDTO[];

  prizes: {
    id: string;
    name: string;
    description: string | null;
    type: string;
    quantity: number;
    assignedAt: string;
    images: {
      id: string;
      url: string | null;
      name: string;
      position: number;
    }[];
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
