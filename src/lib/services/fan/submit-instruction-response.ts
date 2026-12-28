import {
  InstructionMode,
  InstructionStatus,
} from "@/src/generated/prisma/enums";
import prisma from "@/src/lib/prisma";
import { submitInstructionResponseSchema } from "../../zodValidations/registration-submission-instruction";

type SubmitInstructionResponseInput = {
  referenceCode: string;
  instructionId: string;
  message?: string | null;
  attachmentFileAssetIds?: string[];
};

type ServiceResult<T> =
  | {
      success: true;
      data: T;
      message: string;
    }
  | {
      success: false;
      message: string;
    };

const allowedMimeTypes = ["image/jpeg", "image/png", "application/pdf"];

const maxFileSize = 4 * 1024 * 1024;

export async function submitInstructionResponse(
  input: SubmitInstructionResponseInput,
): Promise<ServiceResult<{ responseId: string }>> {
  const referenceCode = input.referenceCode.trim().toUpperCase();

  if (!referenceCode) {
    return {
      success: false,
      message: "A valid tracking reference is required.",
    };
  }

  const parsed = submitInstructionResponseSchema.safeParse({
    instructionId: input.instructionId,
    message: input.message,
    attachmentFileAssetIds: input.attachmentFileAssetIds ?? [],
  });

  if (!parsed.success) {
    return {
      success: false,
      message: parsed.error.issues[0]?.message ?? "Invalid response details.",
    };
  }

  const attachmentFileAssetIds = parsed.data.attachmentFileAssetIds;
  const message = parsed.data.message?.trim() || null;

  if (new Set(attachmentFileAssetIds).size !== attachmentFileAssetIds.length) {
    return {
      success: false,
      message: "Duplicate attachments are not allowed.",
    };
  }

  try {
    const instruction = await prisma.submissionInstruction.findFirst({
      where: {
        id: parsed.data.instructionId,
        submission: {
          referenceCode,
        },
      },
      select: {
        id: true,
        mode: true,
        responseType: true,
        status: true,
        dueAt: true,
      },
    });

    if (!instruction) {
      return {
        success: false,
        message: "Instruction not found for this tracking reference.",
      };
    }

    if (instruction.mode !== InstructionMode.REQUIRES_RESPONSE) {
      return {
        success: false,
        message: "This instruction does not require a response.",
      };
    }

    if (!instruction.responseType) {
      return {
        success: false,
        message: "This instruction has no response format configured.",
      };
    }

    if (
      instruction.status === InstructionStatus.SETTLED ||
      instruction.status === InstructionStatus.CANCELLED
    ) {
      return {
        success: false,
        message: "This instruction is no longer accepting responses.",
      };
    }

    if (
      instruction.status !== InstructionStatus.PENDING &&
      instruction.status !== InstructionStatus.ACTION_REQUIRED
    ) {
      return {
        success: false,
        message: "A response is already awaiting review.",
      };
    }

    if (instruction.dueAt && instruction.dueAt.getTime() < Date.now()) {
      return {
        success: false,
        message: "The deadline for this instruction has passed.",
      };
    }

    if (
      (instruction.responseType === "TEXT" ||
        instruction.responseType === "TEXT_AND_FILE") &&
      !message
    ) {
      return {
        success: false,
        message: "Please enter your response message.",
      };
    }

    if (
      (instruction.responseType === "FILE" ||
        instruction.responseType === "TEXT_AND_FILE") &&
      attachmentFileAssetIds.length === 0
    ) {
      return {
        success: false,
        message: "Please attach the required file.",
      };
    }

    if (attachmentFileAssetIds.length > 0) {
      const files = await prisma.fileAsset.findMany({
        where: {
          id: {
            in: attachmentFileAssetIds,
          },
          provider: "UPLOADTHING",
          uploadedById: null,
          mimeType: {
            in: allowedMimeTypes,
          },
          size: {
            gt: 0,
            lte: maxFileSize,
          },
          supportPaymentProofs: {
            none: {},
          },
          instructionAttachments: {
            none: {},
          },
          instructionResponseAttachments: {
            none: {},
          },
        },
        select: {
          id: true,
        },
      });

      if (files.length !== attachmentFileAssetIds.length) {
        return {
          success: false,
          message:
            "One or more attachments are invalid, unavailable, or already in use.",
        };
      }
    }

    const response = await prisma.$transaction(async (transaction) => {
      const instructionUpdate =
        await transaction.submissionInstruction.updateMany({
          where: {
            id: instruction.id,
            mode: InstructionMode.REQUIRES_RESPONSE,
            status: {
              in: [
                InstructionStatus.PENDING,
                InstructionStatus.ACTION_REQUIRED,
              ],
            },
            OR: [{ dueAt: null }, { dueAt: { gte: new Date() } }],
          },
          data: {
            status: InstructionStatus.SUBMITTED,
            settledAt: null,
          },
        });

      if (instructionUpdate.count !== 1) {
        throw new Error("INSTRUCTION_NO_LONGER_ACCEPTING_RESPONSES");
      }

      return transaction.instructionResponse.create({
        data: {
          instructionId: instruction.id,
          message,
          status: "SUBMITTED",
          attachments: {
            create: attachmentFileAssetIds.map((fileAssetId) => ({
              fileAssetId,
            })),
          },
        },
        select: {
          id: true,
        },
      });
    });

    return {
      success: true,
      data: {
        responseId: response.id,
      },
      message: "Your response has been submitted successfully.",
    };
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "INSTRUCTION_NO_LONGER_ACCEPTING_RESPONSES"
    ) {
      return {
        success: false,
        message:
          "This instruction has changed or a response is already awaiting review. Refresh the page and try again.",
      };
    }

    return {
      success: false,
      message: "Unable to submit your response. Please try again.",
    };
  }
}
