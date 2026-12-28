"use server";

import { submitInstructionResponse } from "@/src/lib/services/fan/submit-instruction-response";

type SubmitInstructionResponseActionInput = {
  referenceCode: string;
  instructionId: string;
  message?: string | null;
  attachmentFileAssetIds?: string[];
};

type SubmitInstructionResponseActionResult =
  | {
      success: true;
      message: string;
      responseId: string;
    }
  | {
      success: false;
      message: string;
    };

export async function submitInstructionResponseAction(
  input: SubmitInstructionResponseActionInput,
): Promise<SubmitInstructionResponseActionResult> {
  if (
    !input ||
    typeof input.referenceCode !== "string" ||
    typeof input.instructionId !== "string"
  ) {
    return {
      success: false,
      message: "Invalid response submission.",
    };
  }

  try {
    const result = await submitInstructionResponse({
      referenceCode: input.referenceCode,
      instructionId: input.instructionId,
      message: input.message,
      attachmentFileAssetIds: input.attachmentFileAssetIds,
    });

    if (!result.success) {
      return {
        success: false,
        message: result.message,
      };
    }

    return {
      success: true,
      message: result.message,
      responseId: result.data.responseId,
    };
  } catch {
    return {
      success: false,
      message: "Unable to submit your response. Please try again.",
    };
  }
}
