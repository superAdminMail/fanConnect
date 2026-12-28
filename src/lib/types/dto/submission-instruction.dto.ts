import {
  CreateSubmissionInstructionInput,
  UpdateSubmissionInstructionInput,
  SubmitInstructionResponseInput,
  ReviewInstructionResponseInput,
} from "../../zodValidations/registration-submission-instruction";

export type CreateSubmissionInstructionDTO =
  CreateSubmissionInstructionInput & {
    submissionId: string;
  };

export type UpdateSubmissionInstructionDTO =
  UpdateSubmissionInstructionInput & {
    instructionId: string;
  };

export type SubmitInstructionResponseDTO = SubmitInstructionResponseInput;

export type ReviewInstructionResponseDTO = ReviewInstructionResponseInput;
