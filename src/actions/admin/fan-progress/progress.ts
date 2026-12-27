"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/src/lib/prisma";
import { StageActivityType, StageStatus } from "@/src/generated/prisma/client";
import { UserRole } from "@/src/generated/prisma/enums";
import { getCurrentUserWithRole } from "@/src/lib/auth/user-role";

type ProgressActionResult = {
  success: boolean;
  message: string;
};

async function authorizeAdmin(): Promise<
  { success: true; userId: string } | { success: false; message: string }
> {
  const currentUser = await getCurrentUserWithRole([UserRole.ADMIN]);

  if (!currentUser) {
    return {
      success: false,
      message: "You are not authorized to manage registration progress.",
    };
  }

  return { success: true, userId: currentUser.id };
}

function refreshProgress() {
  revalidatePath("/account/dashboard/admin/progress");
}

export async function initializeSubmissionProgressAction(
  submissionId: string,
): Promise<ProgressActionResult> {
  const authorization = await authorizeAdmin();

  if (!authorization.success) return authorization;

  if (!submissionId.trim()) {
    return { success: false, message: "Invalid submission." };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const submission = await tx.campaignSubmission.findUnique({
        where: { id: submissionId },
        select: {
          status: true,
          campaignId: true,
        },
      });

      if (!submission || submission.status !== "APPROVED") {
        return {
          success: false,
          message: "Only approved registrations can receive progress stages.",
        };
      }

      const campaignStages = await tx.campaignStage.findMany({
        where: {
          campaignId: submission.campaignId,
          isActive: true,
        },
        select: {
          id: true,
        },
      });

      if (campaignStages.length === 0) {
        return {
          success: false,
          message: "This campaign has no active progress stages.",
        };
      }

      await tx.submissionStage.createMany({
        data: campaignStages.map((stage) => ({
          submissionId,
          campaignStageId: stage.id,
        })),
        skipDuplicates: true,
      });

      return {
        success: true,
        message: "Registration progress stages initialized successfully.",
      };
    });

    if (result.success) refreshProgress();

    return result;
  } catch {
    return {
      success: false,
      message: "Unable to initialize registration progress.",
    };
  }
}

export async function updateSubmissionStageAction(
  stageId: string,
  status: StageStatus,
  note?: string,
): Promise<ProgressActionResult> {
  const authorization = await authorizeAdmin();

  if (!authorization.success) return authorization;

  if (!stageId.trim() || !Object.values(StageStatus).includes(status)) {
    return { success: false, message: "Invalid stage update." };
  }

  const trimmedNote = note?.trim();

  if (trimmedNote && trimmedNote.length > 1000) {
    return {
      success: false,
      message: "The activity note cannot exceed 1000 characters.",
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const stage = await tx.submissionStage.findUnique({
        where: { id: stageId },
        select: {
          id: true,
          status: true,
          submission: {
            select: {
              status: true,
            },
          },
        },
      });

      if (!stage || stage.submission.status !== "APPROVED") {
        return {
          success: false,
          message: "Approved registration stage not found.",
        };
      }

      if (stage.status === status) {
        return {
          success: false,
          message: "The stage already has this status.",
        };
      }

      const now = new Date();

      const activityAction =
        status === "COMPLETED"
          ? StageActivityType.STAGE_COMPLETED
          : status === "BLOCKED"
            ? StageActivityType.STAGE_BLOCKED
            : status === "SKIPPED"
              ? StageActivityType.STAGE_SKIPPED
              : stage.status === "NOT_STARTED" &&
                  ["IN_PROGRESS", "PROCESSING"].includes(status)
                ? StageActivityType.STAGE_STARTED
                : StageActivityType.STATUS_CHANGED;

      await tx.submissionStage.update({
        where: { id: stageId },
        data: {
          status,
          startedAt:
            status === "NOT_STARTED"
              ? null
              : stage.status === "NOT_STARTED"
                ? now
                : undefined,
          completedAt: status === "COMPLETED" ? now : null,
        },
      });

      await tx.stageActivity.create({
        data: {
          submissionStageId: stageId,
          userId: authorization.userId,
          action: activityAction,
          previousStatus: stage.status,
          newStatus: status,
          note: trimmedNote ?? null,
        },
      });

      return {
        success: true,
        message: "Progress stage updated successfully.",
      };
    });

    if (result.success) refreshProgress();

    return result;
  } catch {
    return {
      success: false,
      message: "Unable to update this progress stage.",
    };
  }
}

export async function assignSubmissionStageAction(
  stageId: string,
  assignedToId: string | null,
): Promise<ProgressActionResult> {
  const authorization = await authorizeAdmin();

  if (!authorization.success) return authorization;

  if (!stageId.trim()) {
    return { success: false, message: "Invalid progress stage." };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const stage = await tx.submissionStage.findUnique({
        where: { id: stageId },
        select: {
          id: true,
          assignedToId: true,
          submission: {
            select: {
              status: true,
            },
          },
        },
      });

      if (!stage || stage.submission.status !== "APPROVED") {
        return {
          success: false,
          message: "Approved registration stage not found.",
        };
      }

      if (stage.assignedToId === assignedToId) {
        return {
          success: false,
          message: "This assignment is already set.",
        };
      }

      if (assignedToId) {
        const assignee = await tx.user.findUnique({
          where: { id: assignedToId },
          select: {
            id: true,
            role: true,
          },
        });

        if (
          !assignee ||
          (assignee.role !== UserRole.ADMIN &&
            assignee.role !== UserRole.MODERATOR)
        ) {
          return {
            success: false,
            message: "The selected manager is not eligible for assignment.",
          };
        }
      }

      await tx.submissionStage.update({
        where: { id: stageId },
        data: { assignedToId },
      });

      await tx.stageActivity.create({
        data: {
          submissionStageId: stageId,
          userId: authorization.userId,
          action: assignedToId
            ? StageActivityType.ASSIGNED
            : StageActivityType.UNASSIGNED,
          note: assignedToId
            ? "A manager was assigned to this stage."
            : "The stage assignment was removed.",
          metadata: {
            previousAssignedToId: stage.assignedToId,
            assignedToId,
          },
        },
      });

      return {
        success: true,
        message: assignedToId
          ? "Stage manager assigned successfully."
          : "Stage manager unassigned successfully.",
      };
    });

    if (result.success) refreshProgress();

    return result;
  } catch {
    return {
      success: false,
      message: "Unable to update the stage assignment.",
    };
  }
}

export async function addSubmissionStageNoteAction(
  stageId: string,
  note: string,
): Promise<ProgressActionResult> {
  const authorization = await authorizeAdmin();

  if (!authorization.success) return authorization;

  const trimmedNote = note.trim();

  if (!stageId.trim() || !trimmedNote) {
    return {
      success: false,
      message: "A progress stage and note are required.",
    };
  }

  if (trimmedNote.length > 2000) {
    return {
      success: false,
      message: "The note cannot exceed 2000 characters.",
    };
  }

  try {
    const result = await prisma.$transaction(async (tx) => {
      const stage = await tx.submissionStage.findUnique({
        where: { id: stageId },
        select: {
          id: true,
          adminNotes: true,
          submission: {
            select: {
              status: true,
            },
          },
        },
      });

      if (!stage || stage.submission.status !== "APPROVED") {
        return {
          success: false,
          message: "Approved registration stage not found.",
        };
      }

      const updatedNotes = stage.adminNotes
        ? `${stage.adminNotes}\n\n${trimmedNote}`
        : trimmedNote;

      await tx.submissionStage.update({
        where: { id: stageId },
        data: {
          adminNotes: updatedNotes,
        },
      });

      await tx.stageActivity.create({
        data: {
          submissionStageId: stageId,
          userId: authorization.userId,
          action: StageActivityType.NOTE_ADDED,
          note: trimmedNote,
        },
      });

      return {
        success: true,
        message: "Progress note added successfully.",
      };
    });

    if (result.success) refreshProgress();

    return result;
  } catch {
    return {
      success: false,
      message: "Unable to add the progress note.",
    };
  }
}
