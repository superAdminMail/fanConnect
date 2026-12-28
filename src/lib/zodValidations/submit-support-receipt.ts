import { z } from "zod";

export const submitSupportReceiptSchema = z.object({
  referenceCode: z
    .string()
    .trim()
    .min(1, "Registration reference is required.")
    .max(100, "Invalid registration reference."),

  amount: z
    .number()
    .finite("Enter a valid contribution amount.")
    .positive("Contribution amount must be greater than zero.")
    .max(9999999999.99, "Contribution amount is too large."),

  paymentReference: z
    .string()
    .trim()
    .max(150, "Payment reference is too long.")
    .optional(),

  fanNote: z
    .string()
    .trim()
    .max(1000, "Note must not exceed 1000 characters.")
    .optional(),

  proofFileAssetId: z
    .string()
    .trim()
    .min(1, "Payment receipt is required.")
    .max(100, "Invalid receipt file."),
});

export type SubmitSupportReceiptInput = z.infer<
  typeof submitSupportReceiptSchema
>;
