"use server";

import prisma from "@/src/lib/prisma";
import { UserRole } from "@/src/generated/prisma/enums";
import { isCurrentUserInRole } from "@/src/lib/auth/user-role";
import {
  createCampaignAccess,
  buildCampaignRegistrationUrl,
  decryptCampaignAccessToken,
  getCampaignAccessStatus,
} from "@/src/lib/services/generate-campaign-access";
import {
  createCampaignAccessSchema,
  type CreateCampaignAccessInput,
} from "@/src/lib/zodValidations/campaign-access";
import type {
  CampaignAccessItem,
  CreateCampaignAccessResult,
} from "@/src/lib/types/actions";

async function isAuthorizedAdmin() {
  return isCurrentUserInRole([UserRole.ADMIN]);
}

export async function createCampaignAccessAction(
  input: CreateCampaignAccessInput,
): Promise<CreateCampaignAccessResult> {
  try {
    if (!(await isAuthorizedAdmin())) {
      return {
        success: false,
        message: "You are not authorized to generate campaign links.",
      };
    }

    const parsed = createCampaignAccessSchema.safeParse(input);

    if (!parsed.success) {
      return {
        success: false,
        message: "Please check the information provided.",
        fieldErrors: parsed.error.flatten().fieldErrors,
      };
    }

    const { campaignId, expiresAt, maxUses } = parsed.data;

    const access = await createCampaignAccess({
      campaignId,
      expiresAt: expiresAt ? new Date(expiresAt) : null,
      maxUses: maxUses ?? null,
    });

    const registrationUrl = buildCampaignRegistrationUrl(access.accessToken);

    return {
      success: true,
      message: "Campaign registration link generated successfully.",
      accessId: access.id,
      registrationUrl,
      expiresAt: access.expiresAt?.toISOString() ?? null,
      maxUses: access.maxUses,
    };
  } catch (error) {
    if (error instanceof Error) {
      switch (error.message) {
        case "APPLICATION_URL_NOT_CONFIGURED":
        case "INVALID_APPLICATION_URL":
          return {
            success: false,
            message: "The application URL is not configured correctly.",
          };

        case "CAMPAIGN_NOT_FOUND":
          return {
            success: false,
            message: "The selected campaign could not be found.",
          };

        case "INVALID_MAX_USES":
          return {
            success: false,
            message: "The usage limit must be a positive whole number.",
          };

        case "INVALID_EXPIRY_DATE":
          return {
            success: false,
            message: "The expiry date must be in the future.",
          };
      }
    }

    return {
      success: false,
      message: "We could not generate the registration link.",
    };
  }
}

export async function getCampaignAccessesAction(campaignId: string): Promise<{
  success: boolean;
  message: string;
  accesses?: CampaignAccessItem[];
}> {
  try {
    if (!(await isAuthorizedAdmin())) {
      return {
        success: false,
        message: "You are not authorized to view campaign links.",
      };
    }

    const normalizedCampaignId = campaignId.trim();

    if (!normalizedCampaignId) {
      return {
        success: false,
        message: "Campaign ID is required.",
      };
    }

    const accesses = await prisma.campaignAccess.findMany({
      where: {
        campaignId: normalizedCampaignId,
      },
      orderBy: {
        createdAt: "desc",
      },
      select: {
        id: true,
        encryptedToken: true,
        isActive: true,
        expiresAt: true,
        maxUses: true,
        usageCount: true,
        createdAt: true,
        campaign: {
          select: { status: true, startsAt: true, endsAt: true },
        },
      },
    });

    return {
      success: true,
      message: "Campaign links retrieved successfully.",
      accesses: accesses.map((access) => {
        const status = getCampaignAccessStatus(access);
        const accessToken = decryptCampaignAccessToken(access.encryptedToken);

        return {
          id: access.id,
          registrationUrl: buildCampaignRegistrationUrl(accessToken),
          isActive: access.isActive,
          expiresAt: access.expiresAt?.toISOString() ?? null,
          maxUses: access.maxUses,
          usageCount: access.usageCount,
          createdAt: access.createdAt.toISOString(),
          status,
        };
      }),
    };
  } catch {
    return {
      success: false,
      message: "Could not retrieve campaign links.",
    };
  }
}

export async function deactivateCampaignAccessAction(
  campaignId: string,
  accessId: string,
): Promise<{ success: boolean; message: string }> {
  try {
    if (!(await isAuthorizedAdmin())) {
      return {
        success: false,
        message: "You are not authorized to deactivate campaign links.",
      };
    }

    const normalizedCampaignId = campaignId.trim();
    const normalizedAccessId = accessId.trim();

    if (!normalizedCampaignId || !normalizedAccessId) {
      return {
        success: false,
        message: "Invalid campaign access details.",
      };
    }

    const result = await prisma.campaignAccess.updateMany({
      where: {
        id: normalizedAccessId,
        campaignId: normalizedCampaignId,
        isActive: true,
      },
      data: {
        isActive: false,
      },
    });

    if (result.count === 0) {
      return {
        success: false,
        message: "The link was not found or is already deactivated.",
      };
    }

    return {
      success: true,
      message: "Campaign registration link deactivated successfully.",
    };
  } catch {
    return {
      success: false,
      message: "Could not deactivate this campaign link.",
    };
  }
}
