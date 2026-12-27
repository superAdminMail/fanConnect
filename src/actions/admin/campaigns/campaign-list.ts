"use server";

import { UserRole } from "@/src/generated/prisma/enums";
import {
  getAdminCampaigns,
  getAdminCampaignById,
} from "@/src/lib/services/fetch-admin-campaigns";
import { isCurrentUserInRole } from "@/src/lib/auth/user-role";
import type {
  GetAdminCampaignByIdResult,
  GetAdminCampaignsResult,
} from "@/src/lib/types/actions";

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

    return {
      success: true,
      campaigns,
    };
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
      return {
        success: false,
        message: "Invalid campaign ID.",
      };
    }

    const campaign = await getAdminCampaignById(campaignId);

    if (!campaign) {
      return {
        success: false,
        message: "Campaign not found.",
      };
    }

    return {
      success: true,
      campaign,
    };
  } catch {
    return {
      success: false,
      message: "Could not retrieve campaign. Please try again.",
    };
  }
}
