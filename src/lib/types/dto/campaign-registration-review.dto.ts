export type CampaignRegistrationReviewStatus =
  | "PENDING"
  | "UNDER_REVIEW"
  | "APPROVED"
  | "REJECTED";

export type CampaignRegistrationReviewInputDTO = {
  campaignId: string;
  registrationId: string;
  reviewedById: string;
  status: CampaignRegistrationReviewStatus;
  note?: string | null;
};

export type CampaignRegistrationReviewResultDTO =
  | {
      success: true;
      message: string;
    }
  | {
      success: false;
      message: string;
    };
