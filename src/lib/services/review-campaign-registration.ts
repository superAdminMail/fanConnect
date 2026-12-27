import prisma from "@/src/lib/prisma";
import { SubmissionStatus } from "@/src/generated/prisma/client";
import { UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import type {
  CampaignRegistrationReviewInputDTO,
  CampaignRegistrationReviewResultDTO,
  CampaignRegistrationReviewStatus,
} from "../types/dto/campaign-registration-review.dto";

const allowedStatuses: CampaignRegistrationReviewStatus[] = [
  "PENDING",
  "UNDER_REVIEW",
  "APPROVED",
  "REJECTED",
];

function toPrismaStatus(
  status: CampaignRegistrationReviewStatus,
): SubmissionStatus {
  switch (status) {
    case "PENDING":
      return SubmissionStatus.PENDING;
    case "UNDER_REVIEW":
      return SubmissionStatus.UNDER_REVIEW;
    case "APPROVED":
      return SubmissionStatus.APPROVED;
    case "REJECTED":
      return SubmissionStatus.REJECTED;
  }
}

export async function reviewCampaignRegistration(
  input: CampaignRegistrationReviewInputDTO,
): Promise<CampaignRegistrationReviewResultDTO> {
  const currentUser = await requireRole({ roles: [UserRole.ADMIN] });

  const campaignId = input.campaignId.trim();
  const registrationId = input.registrationId.trim();
  const reviewedById = input.reviewedById.trim();
  const note = input.note?.trim() || null;

  if (!campaignId || !registrationId || !reviewedById) {
    return {
      success: false,
      message: "Campaign, registration, and reviewer information are required.",
    };
  }

  if (reviewedById !== currentUser.id) {
    return {
      success: false,
      message: "The reviewer is not authorized to review registrations.",
    };
  }

  if (!allowedStatuses.includes(input.status)) {
    return {
      success: false,
      message: "Invalid registration status.",
    };
  }

  const status = toPrismaStatus(input.status);

  try {
    return await prisma.$transaction(async (tx) => {
      const submission = await tx.campaignSubmission.findFirst({
        where: {
          id: registrationId,
          campaignId,
        },
        select: {
          id: true,
          status: true,
        },
      });

      if (!submission) {
        return {
          success: false,
          message: "Registration not found.",
        };
      }

      const reviewer = await tx.user.findUnique({
        where: {
          id: reviewedById,
        },
        select: {
          id: true,
          role: true,
        },
      });

      if (!reviewer || reviewer.role !== UserRole.ADMIN) {
        return {
          success: false,
          message: "The reviewer is not authorized to review registrations.",
        };
      }

      if (submission.status === status) {
        return {
          success: false,
          message: "The registration already has this status.",
        };
      }

      await tx.campaignSubmission.update({
        where: {
          id: submission.id,
        },
        data: {
          status,
          reviewedById,
          reviewedAt: new Date(),
          ...(note !== null ? { adminNotes: note } : {}),
        },
      });

      await tx.submissionStatusHistory.create({
        data: {
          submissionId: submission.id,
          previousStatus: submission.status,
          newStatus: status,
          changedById: reviewedById,
          note,
        },
      });

      return {
        success: true,
        message: `Registration ${input.status.toLowerCase().replaceAll("_", " ")} successfully.`,
      };
    });
  } catch {
    return {
      success: false,
      message: "Could not update the registration. Please try again.",
    };
  }
}
