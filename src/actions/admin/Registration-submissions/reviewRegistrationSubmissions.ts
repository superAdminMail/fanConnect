"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/src/lib/prisma";
import { PrizeType } from "@/src/generated/prisma/client";
import { UserRole } from "@/src/generated/prisma/enums";
import { getCurrentUserWithRole } from "@/src/lib/auth/user-role";

type SubmissionReviewResult = {
  success: boolean;
  message: string;
};

type AssignSubmissionPrizeInput = {
  submissionId: string;
  name: string;
  description?: string;
  type: PrizeType;
  quantity?: number;
  imageFileAssetIds?: string[];
};

async function authorizeAdmin(): Promise<
  { success: true; userId: string } | { success: false; message: string }
> {
  const currentUser = await getCurrentUserWithRole([UserRole.ADMIN]);

  if (!currentUser) {
    return {
      success: false,
      message: "You are not authorized to manage submissions.",
    };
  }

  return { success: true, userId: currentUser.id };
}

function refreshSubmissions() {
  revalidatePath("/account/dashboard/admin/submissions");
  revalidatePath("/account/dashboard/admin/progress");
}

async function reviewSubmission(
  submissionId: string,
  newStatus: "APPROVED" | "REJECTED",
  note?: string,
): Promise<SubmissionReviewResult> {
  const authorization = await authorizeAdmin();

  if (!authorization.success) return authorization;

  if (!submissionId.trim()) {
    return {
      success: false,
      message: "Invalid submission.",
    };
  }

  if (newStatus === "REJECTED" && !note?.trim()) {
    return {
      success: false,
      message: "A rejection reason is required.",
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const submission = await tx.campaignSubmission.findUnique({
        where: { id: submissionId },
        select: { status: true },
      });

      if (!submission) {
        return {
          success: false,
          message: "Submission not found.",
        };
      }

      if (
        submission.status !== "PENDING" &&
        submission.status !== "UNDER_REVIEW"
      ) {
        return {
          success: false,
          message: "This submission has already been reviewed.",
        };
      }

      const updateResult = await tx.campaignSubmission.updateMany({
        where: {
          id: submissionId,
          status: {
            in: ["PENDING", "UNDER_REVIEW"],
          },
        },
        data: {
          status: newStatus,
          reviewedById: authorization.userId,
          reviewedAt: new Date(),
          ...(newStatus === "REJECTED" ? { adminNotes: note?.trim() } : {}),
        },
      });

      if (updateResult.count === 0) {
        return {
          success: false,
          message: "This submission has already been reviewed.",
        };
      }

      await tx.submissionStatusHistory.create({
        data: {
          submissionId,
          previousStatus: submission.status,
          newStatus,
          changedById: authorization.userId,
          note: newStatus === "REJECTED" ? note?.trim() : null,
        },
      });

      return {
        success: true,
        message:
          newStatus === "APPROVED"
            ? "Submission approved successfully."
            : "Submission rejected successfully.",
      };
    });

    if (result.success) refreshSubmissions();

    return result;
  } catch {
    return {
      success: false,
      message: "Unable to review this submission. Please try again.",
    };
  }
}

export async function approveSubmissionAction(
  submissionId: string,
): Promise<SubmissionReviewResult> {
  return reviewSubmission(submissionId, "APPROVED");
}

export async function rejectSubmissionAction(
  submissionId: string,
  reason: string,
): Promise<SubmissionReviewResult> {
  const trimmedReason = reason.trim();

  if (trimmedReason.length > 1000) {
    return {
      success: false,
      message: "The rejection reason cannot exceed 1000 characters.",
    };
  }

  return reviewSubmission(submissionId, "REJECTED", trimmedReason);
}

export async function markSubmissionNotSelectedAction(
  submissionId: string,
): Promise<SubmissionReviewResult> {
  const authorization = await authorizeAdmin();

  if (!authorization.success) return authorization;

  if (!submissionId.trim()) {
    return {
      success: false,
      message: "Invalid submission.",
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const submission = await tx.campaignSubmission.findUnique({
        where: { id: submissionId },
        select: {
          status: true,
          winningStatus: true,
          campaign: {
            select: {
              type: true,
            },
          },
          _count: {
            select: {
              prizes: true,
            },
          },
        },
      });

      if (!submission || submission.status !== "APPROVED") {
        return {
          success: false,
          message: "Only approved submissions can receive a winning decision.",
        };
      }

      if (submission.campaign.type !== "GIVEAWAY") {
        return {
          success: false,
          message:
            "Winning decisions are only available for giveaway campaigns.",
        };
      }

      if (submission._count.prizes > 0) {
        return {
          success: false,
          message:
            "Remove the assigned prize before marking this submission as not selected.",
        };
      }

      if (submission.winningStatus === "NOT_SELECTED") {
        return {
          success: false,
          message: "This submission is already marked as not selected.",
        };
      }

      await tx.campaignSubmission.update({
        where: { id: submissionId },
        data: {
          winningStatus: "NOT_SELECTED",
          winningConfirmedAt: new Date(),
        },
      });

      return {
        success: true,
        message: "Submission marked as not selected.",
      };
    });

    if (result.success) refreshSubmissions();

    return result;
  } catch {
    return {
      success: false,
      message: "Unable to update the winning decision.",
    };
  }
}

export async function assignSubmissionPrizeAction(
  input: AssignSubmissionPrizeInput,
): Promise<SubmissionReviewResult> {
  const authorization = await authorizeAdmin();

  if (!authorization.success) return authorization;

  const name = input.name.trim();
  const description = input.description?.trim() || undefined;
  const quantity = input.quantity ?? 1;

  const imageFileAssetIds = [
    ...new Set(
      (input.imageFileAssetIds ?? []).map((id) => id.trim()).filter(Boolean),
    ),
  ];

  if (!input.submissionId.trim() || !name) {
    return {
      success: false,
      message: "A submission and prize name are required.",
    };
  }

  if (name.length > 150) {
    return {
      success: false,
      message: "The prize name cannot exceed 150 characters.",
    };
  }

  if (description && description.length > 2000) {
    return {
      success: false,
      message: "The prize description cannot exceed 2000 characters.",
    };
  }

  if (
    !Object.values(PrizeType).includes(input.type) ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 1000
  ) {
    return {
      success: false,
      message: "Invalid prize type or quantity.",
    };
  }

  if (imageFileAssetIds.length > 5) {
    return {
      success: false,
      message: "A prize can have a maximum of five images.",
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const submission = await tx.campaignSubmission.findUnique({
        where: { id: input.submissionId },
        select: {
          status: true,
          winningStatus: true,
          campaign: {
            select: {
              type: true,
            },
          },
        },
      });

      if (!submission || submission.status !== "APPROVED") {
        return {
          success: false,
          message: "Only approved submissions can receive prizes.",
        };
      }

      if (submission.campaign.type !== "GIVEAWAY") {
        return {
          success: false,
          message: "Prizes can only be assigned to giveaway submissions.",
        };
      }

      if (submission.winningStatus === "NOT_SELECTED") {
        return {
          success: false,
          message: "This submission has already been marked as not selected.",
        };
      }

      if (imageFileAssetIds.length > 0) {
        const images = await tx.fileAsset.findMany({
          where: {
            id: {
              in: imageFileAssetIds,
            },
            uploadedById: authorization.userId,
            mimeType: {
              startsWith: "image/",
            },
          },
          select: {
            id: true,
          },
        });

        if (images.length !== imageFileAssetIds.length) {
          return {
            success: false,
            message:
              "One or more prize images could not be found or are not available to you.",
          };
        }
      }

      const prize = await tx.submissionPrize.create({
        data: {
          submissionId: input.submissionId,
          name,
          description,
          type: input.type,
          quantity,
          assignedById: authorization.userId,
          images: {
            create: imageFileAssetIds.map((fileAssetId, position) => ({
              fileAssetId,
              position,
            })),
          },
        },
      });

      await tx.campaignSubmission.update({
        where: { id: input.submissionId },
        data: {
          winningStatus: "WON",
          winningConfirmedAt: new Date(),
        },
      });

      return {
        success: true,
        message: "Prize assigned and winning status confirmed successfully.",
      };
    });

    if (result.success) refreshSubmissions();

    return result;
  } catch {
    return {
      success: false,
      message: "Unable to assign this prize. Please try again.",
    };
  }
}
