export type AdminFulfilmentType = "PHYSICAL_DELIVERY" | "PHYSICAL_COLLECTION";

export type AdminFulfilmentStatus =
  | "PENDING"
  | "INFORMATION_REQUIRED"
  | "PREPARING"
  | "READY"
  | "IN_PROGRESS"
  | "COMPLETED"
  | "FAILED"
  | "CANCELLED";

export type AdminDeliveryStatus =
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

export type AdminDeliveryUpdateDTO = {
  id: string;
  status: AdminDeliveryStatus;
  title: string | null;
  description: string | null;
  location: string | null;
  createdAt: string;
  createdBy: {
    id: string;
    name: string;
  } | null;
};

export type AdminDeliveryDTO = {
  id: string;
  status: AdminDeliveryStatus;
  courierName: string | null;
  trackingNumber: string | null;
  trackingUrl: string | null;
  dispatchedAt: string | null;
  estimatedAt: string | null;
  deliveredAt: string | null;
  proofOfDelivery: string | null;
  deliveryNotes: string | null;
  updates: AdminDeliveryUpdateDTO[];
};

export type AdminFulfilmentRecordDTO = {
  id: string | null;
  type: AdminFulfilmentType | null;
  status: AdminFulfilmentStatus | null;
  description: string | null;
  completedAt: string | null;

  prize: {
    id: string;
    name: string;
    description: string | null;
    type: "CAR" | "GIFT_BOX" | "CASH_GIFT" | "OTHER_PHYSICAL";
    quantity: number;
    images: {
      id: string;
      url: string | null;
      name: string;
    }[];
    assignedAt: string;
  };

  submission: {
    id: string;
    referenceCode: string;
    fan: {
      id: string;
      firstName: string;
      lastName: string;
      email: string | null;
      phone: string | null;
    };
    campaign: {
      id: string;
      title: string;
    };
    deliveryAddress: {
      addressLine1: string | null;
      addressLine2: string | null;
      city: string | null;
      state: string | null;
      postalCode: string | null;
      country: string | null;
    };
  };

  delivery: AdminDeliveryDTO | null;
};

export type AdminFulfilmentDTO = {
  stats: {
    totalPrizes: number;
    awaitingSetup: number;
    pending: number;
    inProgress: number;
    completed: number;
    issues: number;
  };
  records: AdminFulfilmentRecordDTO[];
};
