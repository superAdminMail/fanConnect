"use server";

import { reviewCampaignRegistration } from "@/src/lib/services/review-campaign-registration";
import { UserRole } from "@/src/generated/prisma/enums";
import { getCurrentUserWithRole } from "@/src/lib/auth/user-role";
import type {
  CampaignRegistrationReviewInputDTO,
  CampaignRegistrationReviewResultDTO,
  CampaignRegistrationReviewStatus,
} from "@/src/lib/types/dto/campaign-registration-review.dto";

const allowedStatuses: CampaignRegistrationReviewStatus[] = [
  "PENDING",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
];

export async function reviewCampaignRegistrationAction(
  input: Omit<CampaignRegistrationReviewInputDTO, "reviewedById">,
): Promise<CampaignRegistrationReviewResultDTO> {
  try {
    const currentUser = await getCurrentUserWithRole([UserRole.ADMIN]);

    if (!currentUser) {
      return {
        success: false,
        message: "You are not authorized to review registrations.",
      };
    }

    if (
      !input ||
      typeof input.campaignId !== "string" ||
      typeof input.registrationId !== "string" ||
      typeof input.status !== "string"
    ) {
      return {
        success: false,
        message: "Invalid registration review request.",
      };
    }

    const campaignId = input.campaignId.trim();
    const registrationId = input.registrationId.trim();

    if (!campaignId || !registrationId) {
      return {
        success: false,
        message: "Campaign and registration information are required.",
      };
    }

    if (
      !allowedStatuses.includes(
        input.status as CampaignRegistrationReviewStatus,
      )
    ) {
      return {
        success: false,
        message: "Invalid registration status.",
      };
    }

    if (
      input.note !== undefined &&
      input.note !== null &&
      typeof input.note !== "string"
    ) {
      return {
        success: false,
        message: "Invalid review note.",
      };
    }

    const note = input.note?.trim() || null;

    if (note && note.length > 2000) {
      return {
        success: false,
        message: "Review notes cannot exceed 2,000 characters.",
      };
    }

    return await reviewCampaignRegistration({
      campaignId,
      registrationId,
      reviewedById: currentUser.id,
      status: input.status as CampaignRegistrationReviewStatus,
      note,
    });
  } catch {
    return {
      success: false,
      message: "Could not process the registration review. Please try again.",
    };
  }
}
