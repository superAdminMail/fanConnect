import prisma from "@/src/lib/prisma";
import { UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import {
  buildCampaignRegistrationUrl,
  decryptCampaignAccessToken,
  getCampaignAccessStatus,
} from "@/src/lib/services/generate-campaign-access";
import type { CampaignStatus } from "@/src/generated/prisma/enums";
import type { AdminCampaignEditDTO } from "@/src/lib/types/dto/admin-campaign-edit.dto";
import type { UploadedCampaignFile } from "@/src/lib/zodValidations/create-campaign";
import { DEFAULT_CAMPAIGN_EVENT_DETAILS } from "@/src/lib/types/dto/campaign-event";

export type AdminCampaignDTO = {
  id: string;
  type: "GIVEAWAY" | "EVENT";
  title: string;
  description: string | null;
  status: CampaignStatus;
  startsAt: string | null;
  endsAt: string | null;
  createdAt: string;
  registrationCount: number;
  accessLinkCount: number;
  registrationUrl: string | null;
};

function getPrimaryRegistrationUrl(
  accesses: Array<{
    encryptedToken: string;
    isActive: boolean;
    expiresAt: Date | null;
    maxUses: number | null;
    usageCount: number;
  }>,
) {
  const access = accesses.find(
    (candidate) => getCampaignAccessStatus(candidate) === "ACTIVE",
  );

  return access
    ? buildCampaignRegistrationUrl(
        decryptCampaignAccessToken(access.encryptedToken),
      )
    : null;
}

function toAdminCampaignDTO(campaign: {
  id: string;
  type: "GIVEAWAY" | "EVENT";
  title: string;
  description: string | null;
  status: CampaignStatus;
  startsAt: Date | null;
  endsAt: Date | null;
  createdAt: Date;
  _count: { submissions: number; accesses: number };
  accesses: Array<{
    encryptedToken: string;
    isActive: boolean;
    expiresAt: Date | null;
    maxUses: number | null;
    usageCount: number;
  }>;
}): AdminCampaignDTO {
  return {
    id: campaign.id,
    type: campaign.type,
    title: campaign.title,
    description: campaign.description,
    status: campaign.status,
    startsAt: campaign.startsAt?.toISOString() ?? null,
    endsAt: campaign.endsAt?.toISOString() ?? null,
    createdAt: campaign.createdAt.toISOString(),
    registrationCount: campaign._count.submissions,
    accessLinkCount: campaign._count.accesses,
    registrationUrl: getPrimaryRegistrationUrl(campaign.accesses),
  };
}

export async function getAdminCampaigns(): Promise<AdminCampaignDTO[]> {
  await requireRole({ roles: [UserRole.ADMIN] });

  const campaigns = await prisma.campaign.findMany({
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      type: true,
      title: true,
      description: true,
      status: true,
      startsAt: true,
      endsAt: true,
      createdAt: true,
      _count: {
        select: {
          submissions: true,
          accesses: true,
        },
      },
      accesses: {
        orderBy: { createdAt: "asc" },
        select: {
          encryptedToken: true,
          isActive: true,
          expiresAt: true,
          maxUses: true,
          usageCount: true,
        },
      },
    },
  });

  return campaigns.map(toAdminCampaignDTO);
}

export async function getAdminCampaignById(
  campaignId: string,
): Promise<AdminCampaignDTO | null> {
  await requireRole({ roles: [UserRole.ADMIN] });

  const campaign = await prisma.campaign.findUnique({
    where: {
      id: campaignId,
    },
    select: {
      id: true,
      type: true,
      title: true,
      description: true,
      status: true,
      startsAt: true,
      endsAt: true,
      createdAt: true,
      _count: {
        select: {
          submissions: true,
          accesses: true,
        },
      },
      accesses: {
        orderBy: { createdAt: "asc" },
        select: {
          encryptedToken: true,
          isActive: true,
          expiresAt: true,
          maxUses: true,
          usageCount: true,
        },
      },
    },
  });

  if (!campaign) return null;

  return toAdminCampaignDTO(campaign);
}

export async function getAdminCampaignForEdit(
  campaignId: string,
): Promise<AdminCampaignEditDTO | null> {
  await requireRole({ roles: [UserRole.ADMIN] });

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    select: {
      id: true,
      type: true,
      title: true,
      description: true,
      status: true,
      startsAt: true,
      endsAt: true,
      coverImageFileAsset: {
        select: {
          storageKey: true,
          url: true,
          originalName: true,
          size: true,
          mimeType: true,
        },
      },
      ogImageFileAsset: {
        select: {
          storageKey: true,
          url: true,
          originalName: true,
          size: true,
          mimeType: true,
        },
      },
      images: {
        orderBy: { position: "asc" },
        select: {
          id: true,
          fileAsset: {
            select: {
              storageKey: true,
              url: true,
              originalName: true,
              size: true,
              mimeType: true,
            },
          },
        },
      },
      seoTitle: true,
      seoDescription: true,
      socialTitle: true,
      socialDescription: true,
      campaignEventDetails: {
        select: {
          tourName: true,
          venue: true,
          city: true,
          state: true,
          country: true,
          eventStartsAt: true,
          eventEndsAt: true,
          timezone: true,
          supportEnabled: true,
          supportDescription: true,
          suggestedAmount: true,
          supportCurrency: true,
        },
      },
    },
  });

  if (!campaign) return null;

  const toUploadedFile = (
    asset: {
      storageKey: string;
      url: string | null;
      originalName: string;
      size: number;
      mimeType: string;
    } | null,
  ): UploadedCampaignFile | null => {
    if (!asset?.url) return null;

    return {
      key: asset.storageKey,
      url: asset.url,
      name: asset.originalName,
      size: asset.size,
      type: asset.mimeType,
    };
  };

  const event = campaign.campaignEventDetails;

  return {
    id: campaign.id,
    type: campaign.type,
    title: campaign.title,
    description: campaign.description,
    status: campaign.status,
    startsAt: campaign.startsAt?.toISOString() ?? null,
    endsAt: campaign.endsAt?.toISOString() ?? null,
    coverImage: toUploadedFile(campaign.coverImageFileAsset),
    ogImage: toUploadedFile(campaign.ogImageFileAsset),
    galleryImages: campaign.images.flatMap((image) => {
      const file = toUploadedFile(image.fileAsset);

      return file
        ? [
            {
              ...file,
              campaignImageId: image.id,
            },
          ]
        : [];
    }),
    seoTitle: campaign.seoTitle,
    seoDescription: campaign.seoDescription,
    socialTitle: campaign.socialTitle,
    socialDescription: campaign.socialDescription,
    eventDetails: event
      ? {
          tourName: event.tourName ?? "",
          venue: event.venue ?? "",
          city: event.city ?? "",
          state: event.state ?? "",
          country: event.country ?? "",
          eventStartsAt: event.eventStartsAt?.toISOString() ?? "",
          eventEndsAt: event.eventEndsAt?.toISOString() ?? "",
          timezone: event.timezone ?? "",
          supportEnabled: event.supportEnabled,
          supportDescription: event.supportDescription ?? "",
          suggestedAmount: event.suggestedAmount?.toString() ?? "",
          supportCurrency: event.supportCurrency,
        }
      : campaign.type === "EVENT"
        ? { ...DEFAULT_CAMPAIGN_EVENT_DETAILS }
        : null,
  };
}
