export type AdminCampaignRegistrationDetailDTO = {
  id: string;
  referenceCode: string;
  status: "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";
  winningStatus: "PENDING" | "WON" | "NOT_SELECTED";
  submittedAt: string;
  updatedAt: string;
  reviewedAt: string | null;
  winningConfirmedAt: string | null;
  adminNotes: string | null;
  formResponses: string | null;

  campaign: {
    id: string;
    title: string;
    type: "GIVEAWAY" | "EVENT";
    eventDetails: {
      tourName: string | null;
      venue: string | null;
      city: string | null;
      state: string | null;
      country: string | null;
      eventStartsAt: string | null;
      eventEndsAt: string | null;
      timezone: string | null;
      supportEnabled: boolean;
      supportDescription: string | null;
      suggestedAmount: string | null;
      supportCurrency: string;
    } | null;
  };

  fan: {
    id: string;
    firstName: string;
    lastName: string;
    email: string | null;
    phone: string | null;
    address: {
      line1: string | null;
      line2: string | null;
      city: string | null;
      state: string | null;
      postalCode: string | null;
      country: string | null;
    };
  };

  deliveryAddress: {
    line1: string | null;
    line2: string | null;
    city: string | null;
    state: string | null;
    postalCode: string | null;
    country: string | null;
  };

  reviewedBy: {
    id: string;
    name: string;
    email: string;
  } | null;

  statusHistory: {
    id: string;
    previousStatus: "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED" | null;
    newStatus: "PENDING" | "UNDER_REVIEW" | "APPROVED" | "REJECTED";
    note: string | null;
    createdAt: string;
    changedBy: {
      name: string;
      email: string;
    } | null;
  }[];

  instructions: {
    id: string;
    title: string;
    description: string | null;
    details: string | null;
    status: "PENDING" | "SETTLED" | "CANCELLED";
    position: number;
    issuedAt: string;
    settledAt: string | null;
    createdBy: string | null;
    updatedBy: string | null;
  }[];

  stages: {
    id: string;
    campaignStageId: string;
    title: string;
    description: string | null;
    position: number;
    isRequired: boolean;
    status:
      | "NOT_STARTED"
      | "IN_PROGRESS"
      | "PROCESSING"
      | "COMPLETED"
      | "BLOCKED"
      | "SKIPPED";
    assignedTo: string | null;
    startedAt: string | null;
    completedAt: string | null;
    adminNotes: string | null;
    activities: {
      id: string;
      action:
        | "STAGE_STARTED"
        | "STATUS_CHANGED"
        | "STAGE_COMPLETED"
        | "STAGE_BLOCKED"
        | "STAGE_SKIPPED"
        | "NOTE_ADDED"
        | "ASSIGNED"
        | "UNASSIGNED";
      previousStatus:
        | "NOT_STARTED"
        | "IN_PROGRESS"
        | "PROCESSING"
        | "COMPLETED"
        | "BLOCKED"
        | "SKIPPED"
        | null;
      newStatus:
        | "NOT_STARTED"
        | "IN_PROGRESS"
        | "PROCESSING"
        | "COMPLETED"
        | "BLOCKED"
        | "SKIPPED"
        | null;
      note: string | null;
      metadata: string | null;
      createdAt: string;
      user: string | null;
    }[];
  }[];

  prizes: {
    id: string;
    name: string;
    description: string | null;
    type: "CAR" | "GIFT_BOX" | "CASH_GIFT" | "OTHER_PHYSICAL";
    quantity: number;
    specifications: string | null;
    image: {
      fileName: string;
      url: string | null;
      mimeType: string;
    } | null;
    assignedAt: string;
    assignedBy: string | null;
    fulfillment: {
      id: string;
      type: "PHYSICAL_DELIVERY" | "PHYSICAL_COLLECTION";
      status:
        | "PENDING"
        | "INFORMATION_REQUIRED"
        | "PREPARING"
        | "READY"
        | "IN_PROGRESS"
        | "COMPLETED"
        | "FAILED"
        | "CANCELLED";
      description: string | null;
      completedAt: string | null;
      delivery: {
        id: string;
        status:
          | "PENDING"
          | "ADDRESS_VERIFICATION"
          | "READY_FOR_DISPATCH"
          | "DISPATCHED"
          | "IN_TRANSIT"
          | "OUT_FOR_DELIVERY"
          | "DELIVERED"
          | "DELIVERY_FAILED"
          | "RETURNED"
          | "CANCELLED";
        courierName: string | null;
        trackingNumber: string | null;
        trackingUrl: string | null;
        dispatchedAt: string | null;
        estimatedAt: string | null;
        deliveredAt: string | null;
        proofOfDelivery: string | null;
        deliveryNotes: string | null;
        updates: {
          id: string;
          status:
            | "PENDING"
            | "ADDRESS_VERIFICATION"
            | "READY_FOR_DISPATCH"
            | "DISPATCHED"
            | "IN_TRANSIT"
            | "OUT_FOR_DELIVERY"
            | "DELIVERED"
            | "DELIVERY_FAILED"
            | "RETURNED"
            | "CANCELLED";
          title: string | null;
          description: string | null;
          location: string | null;
          createdAt: string;
          createdBy: string | null;
        }[];
      } | null;
    } | null;
  }[];

  supportPayments: {
    id: string;
    paymentMethod: "BANK_TRANSFER" | "CRYPTO";
    amount: string;
    currency: string;
    paymentReference: string | null;
    fanNote: string | null;
    status: "PENDING" | "APPROVED" | "REJECTED";
    submittedAt: string;
    reviewedAt: string | null;
    adminNote: string | null;
    reviewedBy: string | null;
    proof: {
      fileName: string;
      originalName: string;
      mimeType: string;
      url: string | null;
    };
    bankAccount: {
      displayName: string;
      bankName: string;
      accountName: string;
      accountNumber: string;
    } | null;
    cryptoWallet: {
      displayName: string;
      coinName: string;
      coinSymbol: string;
      network: string;
      walletAddress: string;
    } | null;
  }[];

  files: {
    id: string;
    purpose: string | null;
    createdAt: string;
    file: {
      fileName: string;
      originalName: string;
      mimeType: string;
      url: string | null;
    };
  }[];
};
