import prisma from "@/src/lib/prisma";
import type { CampaignSupportOptionsDTO } from "../types/dto/campaign-support-payment.dto";

export async function getCampaignSupportOptions(
  campaignId: string,
): Promise<CampaignSupportOptionsDTO | null> {
  const campaign = await prisma.campaign.findUnique({
    where: {
      id: campaignId,
    },
    select: {
      type: true,
      campaignEventDetails: {
        select: {
          supportEnabled: true,
          supportDescription: true,
          suggestedAmount: true,
          supportCurrency: true,
        },
      },
      campaignBankAccounts: {
        where: {
          isActive: true,
        },
        orderBy: {
          position: "asc",
        },
        select: {
          id: true,
          displayName: true,
          bankName: true,
          accountName: true,
          accountNumber: true,
          currency: true,
          country: true,
          routingNumber: true,
          accountType: true,
          swiftCode: true,
          iban: true,
          sortCode: true,
          bankCode: true,
          branchCode: true,
          branchName: true,
          bankAddress: true,
          beneficiaryAddress: true,
          intermediaryBankName: true,
          intermediaryBankSwiftCode: true,
          intermediaryBankAccountNumber: true,
          instructions: true,
        },
      },
      campaignCryptoWallets: {
        where: {
          isActive: true,
        },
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
          qrCodeFileAsset: {
            select: {
              url: true,
              originalName: true,
            },
          },
        },
      },
    },
  });

  if (!campaign) {
    return null;
  }

  const eventDetails = campaign.campaignEventDetails;
  const supportEnabled =
    campaign.type === "EVENT" && eventDetails?.supportEnabled === true;

  if (!supportEnabled) {
    return {
      enabled: false,
      description: null,
      suggestedAmount: null,
      currency: eventDetails?.supportCurrency ?? "USD",
      bankAccounts: [],
      cryptoWallets: [],
    };
  }

  return {
    enabled: true,
    description: eventDetails.supportDescription,
    suggestedAmount: eventDetails.suggestedAmount?.toNumber() ?? null,
    currency: eventDetails.supportCurrency,
    bankAccounts: campaign.campaignBankAccounts,
    cryptoWallets: campaign.campaignCryptoWallets.map((wallet) => ({
      id: wallet.id,
      displayName: wallet.displayName,
      coinName: wallet.coinName,
      coinSymbol: wallet.coinSymbol,
      network: wallet.network,
      walletAddress: wallet.walletAddress,
      qrCode: wallet.qrCodeFileAsset?.url
        ? {
            url: wallet.qrCodeFileAsset.url,
            name: wallet.qrCodeFileAsset.originalName,
          }
        : null,
      instructions: wallet.instructions,
    })),
  };
}
