import prisma from "@/src/lib/prisma";
import type { SubmitSupportReceiptInput } from "../../zodValidations/submit-support-receipt";

const MAX_RECEIPT_SIZE = 4 * 1024 * 1024;

const ALLOWED_RECEIPT_TYPES = ["image/jpeg", "image/png", "application/pdf"];

type ServiceResult =
  | {
      success: true;
      message: string;
      paymentId: string;
    }
  | {
      success: false;
      message: string;
    };

export async function submitFanSupportPayment(
  input: SubmitSupportReceiptInput,
): Promise<ServiceResult> {
  const submission = await prisma.campaignSubmission.findUnique({
    where: {
      referenceCode: input.referenceCode,
    },
    select: {
      id: true,
      campaignId: true,
      status: true,
      campaign: {
        select: {
          type: true,
          campaignEventDetails: {
            select: {
              supportEnabled: true,
              supportCurrency: true,
            },
          },
        },
      },
      paymentMethodAssignment: {
        select: {
          paymentMethod: true,
          bankAccountId: true,
          cryptoWalletId: true,
          bankAccount: {
            select: {
              campaignId: true,
            },
          },
          cryptoWallet: {
            select: {
              campaignId: true,
            },
          },
        },
      },
    },
  });

  if (!submission) {
    return {
      success: false,
      message: "Registration could not be found.",
    };
  }

  if (submission.status !== "APPROVED") {
    return {
      success: false,
      message:
        "Your registration must be approved before submitting a receipt.",
    };
  }

  const eventDetails = submission.campaign.campaignEventDetails;

  if (submission.campaign.type !== "EVENT" || !eventDetails?.supportEnabled) {
    return {
      success: false,
      message: "Support contributions are not enabled for this event.",
    };
  }

  const assignment = submission.paymentMethodAssignment;

  if (!assignment) {
    return {
      success: false,
      message:
        "A payment destination has not been assigned to your registration.",
    };
  }

  const isBankAssignment =
    assignment.paymentMethod === "BANK_TRANSFER" &&
    assignment.bankAccountId !== null &&
    assignment.cryptoWalletId === null &&
    assignment.bankAccount?.campaignId === submission.campaignId;

  const isCryptoAssignment =
    assignment.paymentMethod === "CRYPTO" &&
    assignment.cryptoWalletId !== null &&
    assignment.bankAccountId === null &&
    assignment.cryptoWallet?.campaignId === submission.campaignId;

  if (!isBankAssignment && !isCryptoAssignment) {
    return {
      success: false,
      message:
        "The assigned payment destination is invalid. Please contact support.",
    };
  }

  const payment = await prisma.$transaction(async (tx) => {
    const proofAsset = await tx.fileAsset.findFirst({
      where: {
        id: input.proofFileAssetId,
        provider: "UPLOADTHING",
        uploadedById: null,
        mimeType: {
          in: ALLOWED_RECEIPT_TYPES,
        },
        size: {
          gt: 0,
          lte: MAX_RECEIPT_SIZE,
        },
        supportPaymentProofs: {
          none: {},
        },
      },
      select: {
        id: true,
      },
    });

    if (!proofAsset) {
      return null;
    }

    return tx.campaignSupportPayment.create({
      data: {
        submissionId: submission.id,
        paymentMethod: assignment.paymentMethod,
        bankAccountId: assignment.bankAccountId,
        cryptoWalletId: assignment.cryptoWalletId,
        amount: input.amount,
        currency: eventDetails.supportCurrency,
        proofFileAssetId: proofAsset.id,
        paymentReference: input.paymentReference || null,
        fanNote: input.fanNote || null,
        status: "PENDING",
      },
      select: {
        id: true,
      },
    });
  });

  if (!payment) {
    return {
      success: false,
      message: "The uploaded receipt is invalid or has already been used.",
    };
  }

  return {
    success: true,
    message: "Your support receipt has been submitted for review.",
    paymentId: payment.id,
  };
}
