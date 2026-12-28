import prisma from "@/src/lib/prisma";
import { UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";

export async function getAdminPaymentDestinations() {
  await requireRole({ roles: [UserRole.ADMIN] });

  const campaigns = await prisma.campaign.findMany({
    where: {
      type: "EVENT",
      campaignEventDetails: {
        is: {
          supportEnabled: true,
        },
      },
    },
    orderBy: {
      createdAt: "desc",
    },
    select: {
      id: true,
      title: true,
      status: true,
      campaignEventDetails: {
        select: {
          supportEnabled: true,
          suggestedAmount: true,
          supportCurrency: true,
        },
      },
      campaignBankAccounts: {
        orderBy: {
          position: "asc",
        },
        select: {
          id: true,
          bankName: true,
          displayName: true,
          accountName: true,
          accountNumber: true,
          currency: true,
          country: true,
          instructions: true,

          isActive: true,
          position: true,
        },
      },
      campaignCryptoWallets: {
        orderBy: {
          position: "asc",
        },
        select: {
          id: true,
          displayName: true,
          coinName: true,
          coinSymbol: true,
          network: true,
          walletAddress: true,
          instructions: true,
          isActive: true,
          position: true,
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
  });

  return campaigns.map((campaign) => ({
    id: campaign.id,
    title: campaign.title,
    status: campaign.status,
    support: campaign.campaignEventDetails
      ? {
          minimumContribution:
            campaign.campaignEventDetails.suggestedAmount?.toString() ?? null,
          currency: campaign.campaignEventDetails.supportCurrency,
        }
      : null,
    bankAccounts: campaign.campaignBankAccounts,
    cryptoWallets: campaign.campaignCryptoWallets.map((wallet) => ({
      ...wallet,
      qrCode: wallet.qrCodeFileAsset
        ? {
            id: wallet.qrCodeFileAsset.id,
            name: wallet.qrCodeFileAsset.originalName,
            url: wallet.qrCodeFileAsset.url,
          }
        : null,
    })),
  }));
}
