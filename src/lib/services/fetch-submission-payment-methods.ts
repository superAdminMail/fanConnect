import prisma from "@/src/lib/prisma";
import { SubmissionStatus, UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import type { SubmissionPaymentMethodsDTO } from "@/src/lib/types/dto/submission-payment-methods.dto";

type ServiceResult =
  | {
      success: true;
      data: SubmissionPaymentMethodsDTO;
    }
  | {
      success: false;
      message: string;
    };

export async function getSubmissionPaymentMethods(
  submissionId: string,
): Promise<ServiceResult> {
  await requireRole({ roles: [UserRole.ADMIN] });

  const submission = await prisma.campaignSubmission.findUnique({
    where: { id: submissionId },
    select: {
      id: true,
      referenceCode: true,
      status: true,
      campaignId: true,
      campaign: {
        select: {
          title: true,
          type: true,
          campaignEventDetails: {
            select: {
              supportEnabled: true,
              supportCurrency: true,
              suggestedAmount: true,
            },
          },
        },
      },
      fan: {
        select: {
          firstName: true,
          lastName: true,
        },
      },
      paymentMethodAssignment: {
        select: {
          id: true,
          paymentMethod: true,
          bankAccountId: true,
          cryptoWalletId: true,
          assignedAt: true,
          bankAccount: {
            select: {
              id: true,
              displayName: true,
              bankName: true,
              accountName: true,
              accountNumber: true,
              currency: true,
              country: true,
              instructions: true,
            },
          },
          cryptoWallet: {
            select: {
              id: true,
              displayName: true,
              coinName: true,
              coinSymbol: true,
              network: true,
              walletAddress: true,
              instructions: true,
              qrCodeFileAsset: {
                select: {
                  id: true,
                  originalName: true,
                  url: true,
                },
              },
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

  const eventDetails = submission.campaign.campaignEventDetails;

  if (submission.campaign.type !== "EVENT" || !eventDetails?.supportEnabled) {
    return {
      success: false,
      message: "This campaign does not support contributions.",
    };
  }

  const [bankAccounts, cryptoWallets] = await Promise.all([
    prisma.campaignBankAccount.findMany({
      where: {
        campaignId: submission.campaignId,
        isActive: true,
      },
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        displayName: true,
        bankName: true,
        accountName: true,
        accountNumber: true,
        currency: true,
        country: true,
        instructions: true,
      },
    }),

    prisma.campaignCryptoWallet.findMany({
      where: {
        campaignId: submission.campaignId,
        isActive: true,
      },
      orderBy: [{ position: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        displayName: true,
        coinName: true,
        coinSymbol: true,
        network: true,
        walletAddress: true,
        instructions: true,
        qrCodeFileAsset: {
          select: {
            id: true,
            originalName: true,
            url: true,
          },
        },
      },
    }),
  ]);

  const assignment = submission.paymentMethodAssignment;

  return {
    success: true,
    data: {
      submission: {
        id: submission.id,
        referenceCode: submission.referenceCode,
        fanName:
          `${submission.fan.firstName} ${submission.fan.lastName}`.trim(),
        campaignId: submission.campaignId,
        campaignName: submission.campaign.title,
        supportCurrency: eventDetails.supportCurrency,
        suggestedAmount: eventDetails.suggestedAmount?.toString() ?? null,
      },
      bankAccounts,
      cryptoWallets,
      assignment: assignment
        ? {
            id: assignment.id,
            paymentMethod: assignment.paymentMethod,
            bankAccountId: assignment.bankAccountId,
            cryptoWalletId: assignment.cryptoWalletId,
            assignedAt: assignment.assignedAt.toISOString(),
            bankAccount: assignment.bankAccount,
            cryptoWallet: assignment.cryptoWallet,
          }
        : null,
    },
  };
}
