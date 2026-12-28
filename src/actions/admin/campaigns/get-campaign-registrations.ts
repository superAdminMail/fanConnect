"use server";

import { UserRole } from "@/src/generated/prisma/enums";
import { getCurrentUserWithRole } from "@/src/lib/auth/user-role";
import { getAdminCampaignRegistrations } from "@/src/lib/services/fetch-admin-campaign-registrations";
import type { GetAdminCampaignRegistrationsResult } from "@/src/lib/types/actions";

export async function getAdminCampaignRegistrationsAction(
  campaignId: string,
): Promise<GetAdminCampaignRegistrationsResult> {
  try {
    const currentUser = await getCurrentUserWithRole([UserRole.ADMIN]);

    if (!currentUser) {
      return {
        success: false,
        message: "You are not authorized to view campaign registrations.",
      };
    }

    if (!campaignId?.trim()) {
      return {
        success: false,
        message: "A valid campaign ID is required.",
      };
    }

    const data = await getAdminCampaignRegistrations(campaignId.trim());

    if (!data) {
      return {
        success: false,
        message: "Campaign not found.",
      };
    }

    return {
      success: true,
      data,
    };
  } catch {
    return {
      success: false,
      message: "Could not retrieve campaign registrations. Please try again.",
    };
  }
}
