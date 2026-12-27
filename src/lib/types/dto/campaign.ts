export const CAMPAIGN_TYPES = {
  GIVEAWAY: "GIVEAWAY",
  EVENT: "EVENT",
} as const;

export type CampaignTypeDto =
  (typeof CAMPAIGN_TYPES)[keyof typeof CAMPAIGN_TYPES];
