import type { CampaignStatus } from "@/src/generated/prisma/enums";
import type { CampaignTypeDto } from "@/src/lib/types/dto/campaign";
import type { CampaignEventDetailsDto } from "@/src/lib/types/dto/campaign-event";
import type { UploadedCampaignFile } from "@/src/lib/zodValidations/create-campaign";

export type AdminCampaignGalleryImageDTO = UploadedCampaignFile & {
  campaignImageId: string;
};

export type AdminCampaignEditDTO = {
  id: string;
  type: CampaignTypeDto;
  title: string;
  description: string | null;
  status: CampaignStatus;
  startsAt: string | null;
  endsAt: string | null;
  coverImage: UploadedCampaignFile | null;
  ogImage: UploadedCampaignFile | null;
  galleryImages: AdminCampaignGalleryImageDTO[];
  seoTitle: string | null;
  seoDescription: string | null;
  socialTitle: string | null;
  socialDescription: string | null;
  eventDetails: CampaignEventDetailsDto | null;
};
