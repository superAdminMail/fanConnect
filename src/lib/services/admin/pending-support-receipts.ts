import prisma from "@/src/lib/prisma";
import { UserRole, SupportPaymentStatus } from "@/src/generated/prisma/enums";
import { getCurrentUserWithRole } from "@/src/lib/auth/user-role";

const RECEIPT_PREVIEW_LIMIT = 6;

export async function getPendingSupportReceipts() {
  const user = await getCurrentUserWithRole([UserRole.ADMIN]);

  if (!user) {
    return {
      success: false as const,
      message: "Unauthorized access.",
    };
  }

  const [receipts, totalPending] = await Promise.all([
    prisma.campaignSupportPayment.findMany({
      where: {
        status: SupportPaymentStatus.PENDING,
      },
      orderBy: {
        submittedAt: "asc",
      },
      take: RECEIPT_PREVIEW_LIMIT,
      select: {
        id: true,
        amount: true,
        currency: true,
        paymentMethod: true,
        paymentReference: true,
        fanNote: true,
        submittedAt: true,
        proofFileAsset: {
          select: {
            originalName: true,
            mimeType: true,
            url: true,
          },
        },
        bankAccount: {
          select: {
            displayName: true,
            bankName: true,
            accountName: true,
            accountNumber: true,
          },
        },
        cryptoWallet: {
          select: {
            displayName: true,
            coinName: true,
            coinSymbol: true,
            network: true,
            walletAddress: true,
          },
        },
        submission: {
          select: {
            id: true,
            referenceCode: true,
            fan: {
              select: {
                firstName: true,
                lastName: true,
                email: true,
                phone: true,
              },
            },
            campaign: {
              select: {
                title: true,
              },
            },
          },
        },
      },
    }),

    prisma.campaignSupportPayment.count({
      where: {
        status: SupportPaymentStatus.PENDING,
      },
    }),
  ]);

  return {
    success: true as const,
    data: {
      totalPending,
      receipts: receipts.map((receipt) => ({
        id: receipt.id,
        amount: receipt.amount.toString(),
        currency: receipt.currency,
        paymentMethod: receipt.paymentMethod,
        paymentReference: receipt.paymentReference,
        fanNote: receipt.fanNote,
        submittedAt: receipt.submittedAt.toISOString(),
        proof: {
          name: receipt.proofFileAsset.originalName,
          mimeType: receipt.proofFileAsset.mimeType,
          url: receipt.proofFileAsset.url,
        },
        bankAccount: receipt.bankAccount,
        cryptoWallet: receipt.cryptoWallet,
        submission: {
          id: receipt.submission.id,
          referenceCode: receipt.submission.referenceCode,
          fan: {
            name: `${receipt.submission.fan.firstName} ${receipt.submission.fan.lastName}`,
            email: receipt.submission.fan.email,
            phone: receipt.submission.fan.phone,
          },
          campaign: {
            title: receipt.submission.campaign.title,
          },
        },
      })),
    },
  };
}
