export type CampaignEventDetailsDto = {
  tourName: string;
  venue: string;
  city: string;
  state: string;
  country: string;
  eventStartsAt: string;
  eventEndsAt: string;
  timezone: string;
  supportEnabled: boolean;
  supportDescription: string;
  suggestedAmount: string;
  supportCurrency: string;
};

export const DEFAULT_CAMPAIGN_EVENT_DETAILS: CampaignEventDetailsDto = {
  tourName: "",
  venue: "",
  city: "",
  state: "",
  country: "",
  eventStartsAt: "",
  eventEndsAt: "",
  timezone: "Africa/Lagos",
  supportEnabled: false,
  supportDescription: "",
  suggestedAmount: "",
  supportCurrency: "NGN",
};
