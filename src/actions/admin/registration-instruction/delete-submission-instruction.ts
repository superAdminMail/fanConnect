"use server";

import { deleteSubmissionInstruction } from "@/src/lib/services/admin/registration-submission-instructions";

type DeleteSubmissionInstructionResult =
  | { success: true; message: string }
  | { success: false; message: string };

export async function deleteSubmissionInstructionAction(
  instructionId: string,
): Promise<DeleteSubmissionInstructionResult> {
  if (!instructionId?.trim()) {
    return {
      success: false,
      message: "Missing instruction ID.",
    };
  }

  try {
    const result = await deleteSubmissionInstruction(instructionId.trim());

    if (!result.success) {
      return {
        success: false,
        message: result.message,
      };
    }

    return {
      success: true,
      message: "Instruction deleted successfully.",
    };
  } catch {
    return {
      success: false,
      message: "Unable to delete this instruction. Please try again.",
    };
  }
}
