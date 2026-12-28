import prisma from "@/src/lib/prisma";
import { SupportPaymentStatus, UserRole } from "@/src/generated/prisma/enums";
import { getCurrentUserWithRole } from "@/src/lib/auth/user-role";

type ReviewSupportReceiptInput = {
  paymentId: string;
  decision: "APPROVED" | "REJECTED";
  adminNote?: string;
};

export async function reviewSupportReceipt(input: ReviewSupportReceiptInput) {
  const user = await getCurrentUserWithRole([UserRole.ADMIN]);

  if (!user) {
    return {
      success: false as const,
      message: "Unauthorized access.",
    };
  }

  const paymentId = input.paymentId.trim();
  const adminNote = input.adminNote?.trim() || null;

  if (!paymentId) {
    return {
      success: false as const,
      message: "Invalid receipt.",
    };
  }

  if (
    input.decision !== SupportPaymentStatus.APPROVED &&
    input.decision !== SupportPaymentStatus.REJECTED
  ) {
    return {
      success: false as const,
      message: "Invalid review decision.",
    };
  }

  const result = await prisma.campaignSupportPayment.updateMany({
    where: {
      id: paymentId,
      status: SupportPaymentStatus.PENDING,
    },
    data: {
      status: input.decision,
      reviewedById: user.id,
      reviewedAt: new Date(),
      adminNote,
    },
  });

  if (result.count === 0) {
    return {
      success: false as const,
      message: "Receipt not found or has already been reviewed.",
    };
  }

  return {
    success: true as const,
    message:
      input.decision === SupportPaymentStatus.APPROVED
        ? "Receipt approved successfully."
        : "Receipt rejected successfully.",
  };
}
