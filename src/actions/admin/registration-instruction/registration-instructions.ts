"use server";

import { revalidatePath } from "next/cache";

import type {
  CreateSubmissionInstructionDTO,
  UpdateSubmissionInstructionDTO,
} from "@/src/lib/types/dto/submission-instruction.dto";
import {
  createSubmissionInstruction,
  updateSubmissionInstruction,
} from "@/src/lib/services/admin/registration-submission-instructions";

type InstructionActionResult = {
  success: boolean;
  message: string;
};

const revalidateInstructionPaths = (
  campaignId: string,
  submissionId: string,
) => {
  revalidatePath(
    `/account/dashboard/admin/campaigns/${campaignId}/registrations/${submissionId}`,
  );
  revalidatePath("/account/dashboard/admin/progress");
};

export async function createSubmissionInstructionAction(
  input: CreateSubmissionInstructionDTO & {
    campaignId: string;
  },
): Promise<InstructionActionResult> {
  const campaignId = input.campaignId.trim();
  const submissionId = input.submissionId.trim();

  if (!campaignId || !submissionId) {
    return {
      success: false,
      message: "A campaign and submission are required.",
    };
  }

  const { campaignId: _campaignId, ...serviceInput } = input;

  const result = await createSubmissionInstruction(serviceInput);

  if (!result.success) {
    return result;
  }

  revalidateInstructionPaths(campaignId, submissionId);

  return {
    success: true,
    message: "Instruction added successfully.",
  };
}

export async function updateSubmissionInstructionAction(
  input: UpdateSubmissionInstructionDTO & {
    campaignId: string;
    submissionId: string;
  },
): Promise<InstructionActionResult> {
  const campaignId = input.campaignId.trim();
  const submissionId = input.submissionId.trim();

  if (!campaignId || !submissionId) {
    return {
      success: false,
      message: "A campaign and submission are required.",
    };
  }

  const {
    campaignId: _campaignId,
    submissionId: _submissionId,
    ...serviceInput
  } = input;

  const result = await updateSubmissionInstruction(serviceInput);

  if (!result.success) {
    return result;
  }

  revalidateInstructionPaths(campaignId, submissionId);

  return {
    success: true,
    message: "Instruction updated successfully.",
  };
}
