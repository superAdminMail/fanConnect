"use server";

import { UserRole } from "@/src/generated/prisma/enums";
import { getCurrentUserWithRole } from "@/src/lib/auth/user-role";
import { getAdminCampaignRegistrationDetail } from "@/src/lib/services/fetch-admin-campaign-registration-detail";
import type { GetAdminCampaignRegistrationDetailResult } from "@/src/lib/types/actions";

export async function getAdminCampaignRegistrationDetailAction(
  campaignId: string,
  registrationId: string,
): Promise<GetAdminCampaignRegistrationDetailResult> {
  try {
    const currentUser = await getCurrentUserWithRole([UserRole.ADMIN]);

    if (!currentUser) {
      return {
        success: false,
        message: "You are not authorized to view this registration.",
      };
    }

    const normalizedCampaignId = campaignId?.trim();
    const normalizedRegistrationId = registrationId?.trim();

    if (!normalizedCampaignId || !normalizedRegistrationId) {
      return {
        success: false,
        message: "A valid campaign and registration ID are required.",
      };
    }

    const data = await getAdminCampaignRegistrationDetail(
      normalizedCampaignId,
      normalizedRegistrationId,
    );

    if (!data) {
      return {
        success: false,
        message: "Registration not found.",
      };
    }

    return {
      success: true,
      data,
    };
  } catch {
    return {
      success: false,
      message: "Could not retrieve registration details. Please try again.",
    };
  }
}
