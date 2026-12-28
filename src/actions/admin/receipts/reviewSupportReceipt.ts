"use server";

import { reviewSupportReceipt } from "@/src/lib/services/receipts/review-support-receipt";
import { z } from "zod";

const reviewSupportReceiptSchema = z.object({
  paymentId: z.string().trim().min(1, "Receipt ID is required."),
  decision: z.enum(["APPROVED", "REJECTED"]),
  adminNote: z.string().trim().max(1000).optional(),
});

export async function reviewSupportReceiptAction(
  input: z.infer<typeof reviewSupportReceiptSchema>,
) {
  const parsed = reviewSupportReceiptSchema.safeParse(input);

  if (!parsed.success) {
    return {
      success: false as const,
      message: parsed.error.issues[0]?.message ?? "Invalid review details.",
    };
  }

  try {
    return await reviewSupportReceipt(parsed.data);
  } catch {
    return {
      success: false as const,
      message: "Unable to review this receipt. Please try again.",
    };
  }
}
