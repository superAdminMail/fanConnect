"use server";

import { reviewInstructionResponse } from "@/src/lib/services/admin/registration-submission-instructions";

type ReviewInstructionResponseInput = {
  responseId: string;
  decision: "ACCEPTED" | "ACTION_REQUIRED";
  adminFeedback?: string | null;
};

type ReviewInstructionResponseResult =
  | { success: true; message: string }
  | { success: false; message: string };

export async function reviewInstructionResponseAction(
  input: ReviewInstructionResponseInput,
): Promise<ReviewInstructionResponseResult> {
  const responseId = input.responseId?.trim();

  if (!responseId) {
    return {
      success: false,
      message: "Missing fan response.",
    };
  }

  if (input.decision !== "ACCEPTED" && input.decision !== "ACTION_REQUIRED") {
    return {
      success: false,
      message: "Invalid review decision.",
    };
  }

  if (input.decision === "ACTION_REQUIRED" && !input.adminFeedback?.trim()) {
    return {
      success: false,
      message: "Enter feedback explaining what the fan needs to correct.",
    };
  }

  try {
    const result = await reviewInstructionResponse({
      responseId,
      decision: input.decision,
      adminFeedback: input.adminFeedback?.trim() || null,
    });

    if (!result.success) {
      return {
        success: false,
        message: result.message,
      };
    }

    return {
      success: true,
      message:
        input.decision === "ACCEPTED"
          ? "Fan response accepted successfully."
          : "Correction requested successfully.",
    };
  } catch {
    return {
      success: false,
      message: "Unable to review this fan response.",
    };
  }
}
