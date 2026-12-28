"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/src/lib/prisma";
import { CampaignStatus, UserRole } from "@/src/generated/prisma/enums";
import { isCurrentUserInRole } from "@/src/lib/auth/user-role";
import {
  getAdminCampaigns,
  getAdminCampaignById,
  getAdminCampaignForEdit,
} from "@/src/lib/services/fetch-admin-campaigns";
import type {
  GetAdminCampaignByIdResult,
  GetAdminCampaignsResult,
} from "@/src/lib/types/actions";

const allowedTransitions: Record<CampaignStatus, CampaignStatus[]> = {
  DRAFT: [CampaignStatus.ACTIVE],
  ACTIVE: [CampaignStatus.PAUSED, CampaignStatus.CLOSED],
  PAUSED: [CampaignStatus.ACTIVE, CampaignStatus.CLOSED],
  CLOSED: [CampaignStatus.ARCHIVED],
  ARCHIVED: [],
};

async function isAuthorizedAdmin() {
  return isCurrentUserInRole([UserRole.ADMIN]);
}

export async function getAdminCampaignsAction(): Promise<GetAdminCampaignsResult> {
  try {
    if (!(await isAuthorizedAdmin())) {
      return {
        success: false,
        message: "You are not authorized to view campaigns.",
      };
    }

    const campaigns = await getAdminCampaigns();

    return { success: true, campaigns };
  } catch {
    return {
      success: false,
      message: "Could not retrieve campaigns. Please try again.",
    };
  }
}

export async function getAdminCampaignByIdAction(
  campaignId: string,
): Promise<GetAdminCampaignByIdResult> {
  try {
    if (!(await isAuthorizedAdmin())) {
      return {
        success: false,
        message: "You are not authorized to view campaigns.",
      };
    }

    if (!campaignId.trim()) {
      return { success: false, message: "Invalid campaign ID." };
    }

    const campaign = await getAdminCampaignById(campaignId);

    if (!campaign) {
      return { success: false, message: "Campaign not found." };
    }

    return { success: true, campaign };
  } catch {
    return {
      success: false,
      message: "Could not retrieve campaign. Please try again.",
    };
  }
}

export async function updateCampaignStatusAction(
  campaignId: string,
  nextStatus: CampaignStatus,
): Promise<{ success: boolean; message: string }> {
  try {
    if (!(await isAuthorizedAdmin())) {
      return {
        success: false,
        message: "You are not authorized to update campaign status.",
      };
    }

    if (!campaignId.trim()) {
      return { success: false, message: "Invalid campaign ID." };
    }

    if (!Object.values(CampaignStatus).includes(nextStatus)) {
      return { success: false, message: "Invalid campaign status." };
    }

    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
      select: { status: true },
    });

    if (!campaign) {
      return { success: false, message: "Campaign not found." };
    }

    if (!allowedTransitions[campaign.status].includes(nextStatus)) {
      return {
        success: false,
        message: `A campaign with status ${campaign.status.toLowerCase()} cannot be changed to ${nextStatus.toLowerCase()}.`,
      };
    }

    const result = await prisma.campaign.updateMany({
      where: {
        id: campaignId,
        status: campaign.status,
      },
      data: {
        status: nextStatus,
      },
    });

    if (result.count === 0) {
      return {
        success: false,
        message:
          "The campaign status changed before your update. Refresh and try again.",
      };
    }

    revalidatePath("/account/dashboard/admin/campaigns");
    revalidatePath(`/account/dashboard/admin/campaigns/${campaignId}`);

    return {
      success: true,
      message: `Campaign ${nextStatus.toLowerCase().replace("_", " ")} successfully.`,
    };
  } catch (error) {
    console.error("[updateCampaignStatusAction] Failed", {
      campaignId,
      nextStatus,
      error,
    });

    return {
      success: false,
      message: "Could not update campaign status. Please try again.",
    };
  }
}

export async function activateCampaignAction(
  campaignId: string,
): Promise<{ success: boolean; message: string }> {
  return updateCampaignStatusAction(campaignId, CampaignStatus.ACTIVE);
}

export async function getAdminCampaignForEditAction(campaignId: string) {
  try {
    const campaign = await getAdminCampaignForEdit(campaignId);

    if (!campaign) {
      return {
        success: false as const,
        message: "Campaign not found.",
      };
    }

    return {
      success: true as const,
      campaign,
    };
  } catch (error) {
    console.error("GET_ADMIN_CAMPAIGN_FOR_EDIT_ERROR:", error);

    return {
      success: false as const,
      message: "Unable to retrieve campaign details. Please try again.",
    };
  }
}
