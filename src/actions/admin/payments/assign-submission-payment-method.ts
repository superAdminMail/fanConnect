"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import prisma from "@/src/lib/prisma";
import {
  SupportPaymentMethod,
  SubmissionStatus,
  UserRole,
} from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";

type AssignmentResult = {
  success: boolean;
  message: string;
};

const assignmentSchema = z.object({
  submissionId: z.string().min(1, "Registration is required."),
  paymentMethod: z.nativeEnum(SupportPaymentMethod),
  destinationId: z.string().min(1, "Select a payment destination."),
});

async function authorizeAdmin() {
  await requireRole({ roles: [UserRole.ADMIN] });
}

export async function assignSubmissionPaymentMethodAction(input: {
  submissionId: string;
  paymentMethod: SupportPaymentMethod;
  destinationId: string;
}): Promise<AssignmentResult> {
  await authorizeAdmin();

  const validation = assignmentSchema.safeParse(input);

  if (!validation.success) {
    return {
      success: false,
      message:
        validation.error.issues[0]?.message ??
        "Invalid payment assignment details.",
    };
  }

  const { submissionId, paymentMethod, destinationId } = validation.data;

  const submission = await prisma.campaignSubmission.findUnique({
    where: { id: submissionId },
    select: {
      id: true,
      status: true,
      campaignId: true,
      campaign: {
        select: {
          type: true,
          campaignEventDetails: {
            select: {
              supportEnabled: true,
            },
          },
        },
      },
    },
  });

  if (!submission) {
    return {
      success: false,
      message: "Registration not found.",
    };
  }

  if (submission.status !== SubmissionStatus.APPROVED) {
    return {
      success: false,
      message: "Only approved registrations can be assigned a payment method.",
    };
  }

  if (
    submission.campaign.type !== "EVENT" ||
    !submission.campaign.campaignEventDetails?.supportEnabled
  ) {
    return {
      success: false,
      message: "This registration does not support contributions.",
    };
  }

  let bankAccountId: string | null = null;
  let cryptoWalletId: string | null = null;

  if (paymentMethod === SupportPaymentMethod.BANK_TRANSFER) {
    const account = await prisma.campaignBankAccount.findFirst({
      where: {
        id: destinationId,
        campaignId: submission.campaignId,
        isActive: true,
      },
      select: { id: true },
    });

    if (!account) {
      return {
        success: false,
        message: "The selected bank account is unavailable or inactive.",
      };
    }

    bankAccountId = account.id;
  } else if (paymentMethod === SupportPaymentMethod.CRYPTO) {
    const wallet = await prisma.campaignCryptoWallet.findFirst({
      where: {
        id: destinationId,
        campaignId: submission.campaignId,
        isActive: true,
      },
      select: { id: true },
    });

    if (!wallet) {
      return {
        success: false,
        message: "The selected crypto wallet is unavailable or inactive.",
      };
    }

    cryptoWalletId = wallet.id;
  } else {
    return {
      success: false,
      message: "Unsupported payment method.",
    };
  }

  await prisma.submissionPaymentMethodAssignment.upsert({
    where: {
      submissionId,
    },
    create: {
      submissionId,
      paymentMethod,
      bankAccountId,
      cryptoWalletId,
    },
    update: {
      paymentMethod,
      bankAccountId,
      cryptoWalletId,
    },
  });

  revalidatePath("/", "layout");
  revalidatePath("/account/dashboard/admin/payments/destinations");

  return {
    success: true,
    message: "Payment method assigned successfully.",
  };
}
