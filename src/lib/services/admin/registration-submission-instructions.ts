import {
  UserRole,
  InstructionStatus,
  InstructionResponseStatus,
} from "@/src/generated/prisma/enums";
import prisma from "@/src/lib/prisma";
import { getCurrentUserWithRole } from "@/src/lib/auth/user-role";
import type {
  CreateSubmissionInstructionDTO,
  UpdateSubmissionInstructionDTO,
} from "../../types/dto/submission-instruction.dto";
import {
  createSubmissionInstructionSchema,
  reviewInstructionResponseSchema,
  updateSubmissionInstructionSchema,
} from "../../zodValidations/registration-submission-instruction";

type ServiceResult<T> =
  | { success: true; data: T }
  | { success: false; message: string };

const validateAttachments = async (fileAssetIds: string[], adminId: string) => {
  if (fileAssetIds.length === 0) return true;

  const uniqueIds = [...new Set(fileAssetIds)];

  if (uniqueIds.length !== fileAssetIds.length) return false;

  const assets = await prisma.fileAsset.findMany({
    where: {
      id: { in: uniqueIds },
      uploadedById: adminId,
    },
    select: { id: true },
  });

  return assets.length === uniqueIds.length;
};

export const createSubmissionInstruction = async (
  input: CreateSubmissionInstructionDTO,
): Promise<ServiceResult<{ id: string }>> => {
  const { submissionId, ...instructionData } = input;

  const parsed = createSubmissionInstructionSchema.safeParse(instructionData);

  if (!parsed.success) {
    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ?? "Invalid instruction details.",
    };
  }

  const admin = await getCurrentUserWithRole([UserRole.ADMIN]);

  if (!admin) {
    return { success: false, message: "Unauthorized access." };
  }

  try {
    const submission = await prisma.campaignSubmission.findUnique({
      where: { id: submissionId },
      select: { id: true },
    });

    if (!submission) {
      return { success: false, message: "Submission not found." };
    }

    const data = parsed.data;

    const attachmentsValid = await validateAttachments(
      data.attachmentFileAssetIds,
      admin.id,
    );

    if (!attachmentsValid) {
      return {
        success: false,
        message: "One or more attachments are invalid.",
      };
    }

    const instruction = await prisma.submissionInstruction.create({
      data: {
        submissionId,
        title: data.title,
        description: data.description || null,
        details: data.details || null,
        mode: data.mode,
        responseType:
          data.mode === "REQUIRES_RESPONSE" ? data.responseType : null,
        status:
          data.mode === "REQUIRES_RESPONSE" ? InstructionStatus.PENDING : null,
        dueAt: data.dueAt ?? null,
        position: data.position,
        createdById: admin.id,
        attachments: {
          create: data.attachmentFileAssetIds.map((fileAssetId) => ({
            fileAssetId,
          })),
        },
      },
      select: { id: true },
    });

    return { success: true, data: instruction };
  } catch {
    return {
      success: false,
      message: "Unable to create the instruction.",
    };
  }
};

export const updateSubmissionInstruction = async (
  input: UpdateSubmissionInstructionDTO,
): Promise<ServiceResult<{ id: string }>> => {
  const { instructionId, ...instructionData } = input;

  const parsed = updateSubmissionInstructionSchema.safeParse(instructionData);

  if (!parsed.success) {
    return {
      success: false,
      message:
        parsed.error.issues[0]?.message ?? "Invalid instruction details.",
    };
  }

  const admin = await getCurrentUserWithRole([UserRole.ADMIN]);

  if (!admin) {
    return { success: false, message: "Unauthorized access." };
  }

  try {
    const existing = await prisma.submissionInstruction.findUnique({
      where: { id: instructionId },
      select: {
        id: true,
        mode: true,
        responseType: true,
        responses: {
          select: { id: true },
          take: 1,
        },
      },
    });

    if (!existing) {
      return { success: false, message: "Instruction not found." };
    }

    const data = parsed.data;
    const nextMode = data.mode ?? existing.mode;

    const nextResponseType =
      nextMode === "INFORMATIONAL"
        ? null
        : data.responseType === undefined
          ? existing.responseType
          : data.responseType;

    if (nextMode === "REQUIRES_RESPONSE" && !nextResponseType) {
      return {
        success: false,
        message: "Select the required response type.",
      };
    }

    const modeChanged = nextMode !== existing.mode;
    const responseTypeChanged = nextResponseType !== existing.responseType;

    if (existing.responses.length > 0 && (modeChanged || responseTypeChanged)) {
      return {
        success: false,
        message:
          "You cannot change the instruction mode or response type after a fan has responded.",
      };
    }

    if (data.attachmentFileAssetIds !== undefined) {
      const attachmentsValid = await validateAttachments(
        data.attachmentFileAssetIds,
        admin.id,
      );

      if (!attachmentsValid) {
        return {
          success: false,
          message: "One or more attachments are invalid.",
        };
      }
    }

    const instruction = await prisma.$transaction(async (tx) => {
      return tx.submissionInstruction.update({
        where: { id: instructionId },
        data: {
          ...(data.title !== undefined && {
            title: data.title,
          }),
          ...(data.description !== undefined && {
            description: data.description || null,
          }),
          ...(data.details !== undefined && {
            details: data.details || null,
          }),
          ...(data.mode !== undefined && {
            mode: data.mode,
          }),
          ...((data.mode !== undefined || data.responseType !== undefined) && {
            responseType: nextResponseType,
          }),
          ...(modeChanged && {
            status:
              nextMode === "INFORMATIONAL" ? null : InstructionStatus.PENDING,
            settledAt: null,
          }),
          ...(data.dueAt !== undefined && {
            dueAt: data.dueAt,
          }),
          ...(data.position !== undefined && {
            position: data.position,
          }),
          updatedById: admin.id,
          ...(data.attachmentFileAssetIds !== undefined && {
            attachments: {
              deleteMany: {},
              create: data.attachmentFileAssetIds.map((fileAssetId) => ({
                fileAssetId,
              })),
            },
          }),
        },
        select: { id: true },
      });
    });

    return { success: true, data: instruction };
  } catch {
    return {
      success: false,
      message: "Unable to update the instruction.",
    };
  }
};

export const reviewInstructionResponse = async (input: {
  responseId: string;
  decision: "ACCEPTED" | "ACTION_REQUIRED";
  adminFeedback?: string | null;
}): Promise<ServiceResult<{ id: string }>> => {
  const parsed = reviewInstructionResponseSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid review details.",
    };
  }

  const admin = await getCurrentUserWithRole([UserRole.ADMIN]);

  if (!admin) {
    return { success: false, message: "Unauthorized access." };
  }

  try {
    const response = await prisma.instructionResponse.findUnique({
      where: { id: parsed.data.responseId },
      select: {
        id: true,
        status: true,
        instruction: {
          select: {
            id: true,
            mode: true,
            status: true,
          },
        },
      },
    });

    if (!response) {
      return {
        success: false,
        message: "Fan response not found.",
      };
    }

    if (response.status !== InstructionResponseStatus.SUBMITTED) {
      return {
        success: false,
        message: "This response has already been reviewed.",
      };
    }

    if (
      response.instruction.mode !== "REQUIRES_RESPONSE" ||
      response.instruction.status === InstructionStatus.CANCELLED ||
      response.instruction.status === InstructionStatus.SETTLED
    ) {
      return {
        success: false,
        message: "This instruction is no longer awaiting a response review.",
      };
    }

    const result = await prisma.$transaction(async (tx) => {
      const updatedResponse = await tx.instructionResponse.updateMany({
        where: {
          id: response.id,
          status: InstructionResponseStatus.SUBMITTED,
        },
        data: {
          status: parsed.data.decision,
          adminFeedback: parsed.data.adminFeedback?.trim() || null,
          reviewedById: admin.id,
          reviewedAt: new Date(),
        },
      });

      if (updatedResponse.count !== 1) {
        throw new Error("RESPONSE_ALREADY_REVIEWED");
      }

      await tx.submissionInstruction.update({
        where: { id: response.instruction.id },
        data: {
          status:
            parsed.data.decision === "ACCEPTED"
              ? InstructionStatus.SETTLED
              : InstructionStatus.ACTION_REQUIRED,
          settledAt: parsed.data.decision === "ACCEPTED" ? new Date() : null,
          updatedById: admin.id,
        },
      });

      return { id: response.id };
    });

    return { success: true, data: result };
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "RESPONSE_ALREADY_REVIEWED"
    ) {
      return {
        success: false,
        message: "This response has already been reviewed.",
      };
    }

    return {
      success: false,
      message: "Unable to review this response.",
    };
  }
};

export async function deleteSubmissionInstruction(
  instructionId: string,
): Promise<ServiceResult<{ id: string }>> {
  const user = await getCurrentUserWithRole([UserRole.ADMIN]);

  if (!user) {
    return { success: false, message: "Unauthorized access." };
  }

  if (!instructionId.trim()) {
    return { success: false, message: "Missing instruction ID." };
  }

  try {
    const instruction = await prisma.submissionInstruction.findUnique({
      where: { id: instructionId },
      select: {
        id: true,
        _count: {
          select: {
            responses: true,
          },
        },
      },
    });

    if (!instruction) {
      return { success: false, message: "Instruction not found." };
    }

    if (instruction._count.responses > 0) {
      return {
        success: false,
        message:
          "This instruction has fan response history and cannot be deleted. Cancel it instead.",
      };
    }

    const deleted = await prisma.submissionInstruction.deleteMany({
      where: {
        id: instructionId,
        responses: {
          none: {},
        },
      },
    });

    if (deleted.count === 0) {
      return {
        success: false,
        message:
          "The instruction could not be deleted because it may have received a response.",
      };
    }

    return {
      success: true,
      data: { id: instructionId },
    };
  } catch {
    return {
      success: false,
      message: "Unable to delete this instruction.",
    };
  }
}
