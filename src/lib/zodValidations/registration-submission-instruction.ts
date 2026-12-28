import { z } from "zod";

export const instructionModeSchema = z.enum([
  "INFORMATIONAL",
  "REQUIRES_RESPONSE",
]);

export const instructionResponseTypeSchema = z.enum([
  "TEXT",
  "FILE",
  "TEXT_AND_FILE",
]);

export const instructionStatusSchema = z.enum([
  "PENDING",
  "SUBMITTED",
  "UNDER_REVIEW",
  "ACTION_REQUIRED",
  "SETTLED",
  "CANCELLED",
]);

export const instructionResponseStatusSchema = z.enum([
  "SUBMITTED",
  "ACCEPTED",
  "ACTION_REQUIRED",
]);

const fileAssetIdsSchema = z
  .array(z.string().min(1, "Invalid file reference."))
  .max(10, "You can attach a maximum of 10 files.")
  .default([]);

const instructionFieldsSchema = z.object({
  title: z
    .string()
    .trim()
    .min(3, "Title must be at least 3 characters.")
    .max(150),
  description: z.string().trim().max(500).optional().nullable(),
  details: z.string().trim().max(5000).optional().nullable(),
  mode: instructionModeSchema,
  responseType: instructionResponseTypeSchema.nullable().optional(),
  dueAt: z.coerce.date().optional().nullable(),
  position: z.number().int().min(0).default(0),
  attachmentFileAssetIds: fileAssetIdsSchema,
});

export const createSubmissionInstructionSchema =
  instructionFieldsSchema.superRefine((data, ctx) => {
    if (data.mode === "INFORMATIONAL" && data.responseType) {
      ctx.addIssue({
        code: "custom",
        path: ["responseType"],
        message: "Informational instructions cannot have a response type.",
      });
    }

    if (data.mode === "REQUIRES_RESPONSE" && !data.responseType) {
      ctx.addIssue({
        code: "custom",
        path: ["responseType"],
        message: "Select the required response type.",
      });
    }
  });

export const updateSubmissionInstructionSchema = instructionFieldsSchema
  .partial()
  .superRefine((data, ctx) => {
    if (data.mode === "INFORMATIONAL" && data.responseType != null) {
      ctx.addIssue({
        code: "custom",
        path: ["responseType"],
        message: "Informational instructions cannot have a response type.",
      });
    }

    if (
      data.mode === "REQUIRES_RESPONSE" &&
      "responseType" in data &&
      !data.responseType
    ) {
      ctx.addIssue({
        code: "custom",
        path: ["responseType"],
        message: "Select the required response type.",
      });
    }
  });

export const reviewInstructionResponseSchema = z
  .object({
    responseId: z.string().min(1, "Invalid response."),
    decision: z.enum(["ACCEPTED", "ACTION_REQUIRED"]),
    adminFeedback: z.string().trim().max(2000).optional().nullable(),
  })
  .superRefine((data, ctx) => {
    if (data.decision === "ACTION_REQUIRED" && !data.adminFeedback?.trim()) {
      ctx.addIssue({
        code: "custom",
        path: ["adminFeedback"],
        message: "Feedback is required when requesting a correction.",
      });
    }
  });

export const submitInstructionResponseSchema = z.object({
  instructionId: z.string().min(1, "Invalid instruction."),
  message: z.string().trim().max(5000).optional().nullable(),
  attachmentFileAssetIds: fileAssetIdsSchema,
});

export const validateInstructionResponseContent = (
  responseType: z.infer<typeof instructionResponseTypeSchema>,
  data: z.infer<typeof submitInstructionResponseSchema>,
) => {
  const hasMessage = Boolean(data.message?.trim());
  const hasFiles = data.attachmentFileAssetIds.length > 0;

  if (responseType === "TEXT" && !hasMessage) {
    return {
      success: false as const,
      message: "Please enter your response.",
    };
  }

  if (responseType === "FILE" && !hasFiles) {
    return {
      success: false as const,
      message: "Please attach at least one file.",
    };
  }

  if (responseType === "TEXT_AND_FILE" && (!hasMessage || !hasFiles)) {
    return {
      success: false as const,
      message: "A written response and at least one attachment are required.",
    };
  }

  return { success: true as const };
};

export type InstructionMode = z.infer<typeof instructionModeSchema>;
export type InstructionResponseType = z.infer<
  typeof instructionResponseTypeSchema
>;
export type InstructionStatus = z.infer<typeof instructionStatusSchema>;
export type InstructionResponseStatus = z.infer<
  typeof instructionResponseStatusSchema
>;

export type CreateSubmissionInstructionInput = z.infer<
  typeof createSubmissionInstructionSchema
>;

export type UpdateSubmissionInstructionInput = z.infer<
  typeof updateSubmissionInstructionSchema
>;

export type SubmitInstructionResponseInput = z.infer<
  typeof submitInstructionResponseSchema
>;

export type ReviewInstructionResponseInput = z.infer<
  typeof reviewInstructionResponseSchema
>;
