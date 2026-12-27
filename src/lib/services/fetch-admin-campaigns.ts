import prisma from "@/src/lib/prisma";
import { UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import {
  buildCampaignRegistrationUrl,
  decryptCampaignAccessToken,
  getCampaignAccessStatus,
} from "@/src/lib/services/generate-campaign-access";

export type AdminCampaignDTO = {
  id: string;
  type: "GIVEAWAY" | "EVENT";
  title: string;
  description: string | null;
  status: string;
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
  status: string;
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
