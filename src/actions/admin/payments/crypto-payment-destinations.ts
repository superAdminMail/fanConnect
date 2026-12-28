"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/src/lib/prisma";
import { UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import {
  cryptoWalletSchema,
  type CryptoWalletInput,
  type CryptoQrUploadInput,
  cryptoQrUploadSchema,
} from "@/src/lib/zodValidations/crypto-payment-destination";

type CryptoWalletResult = {
  success: boolean;
  message: string;
};

const destinationsPath = "/account/dashboard/admin/payments/destinations";

async function authorizeAdmin() {
  await requireRole({ roles: [UserRole.ADMIN] });
}

async function verifyEligibleCampaign(campaignId: string) {
  return prisma.campaign.findFirst({
    where: {
      id: campaignId,
      type: "EVENT",
      campaignEventDetails: {
        is: {
          supportEnabled: true,
        },
      },
    },
    select: { id: true },
  });
}

async function verifyQrCodeAsset(assetId: string | null | undefined) {
  if (!assetId) return true;

  const asset = await prisma.fileAsset.findUnique({
    where: { id: assetId },
    select: { id: true },
  });

  return Boolean(asset);
}

export async function createCampaignCryptoWalletAction(
  input: CryptoWalletInput,
): Promise<CryptoWalletResult> {
  await authorizeAdmin();

  const validation = cryptoWalletSchema.safeParse(input);

  if (!validation.success) {
    return {
      success: false,
      message: validation.error.issues[0]?.message ?? "Invalid wallet details.",
    };
  }

  const data = validation.data;

  const campaign = await verifyEligibleCampaign(data.campaignId);

  if (!campaign) {
    return {
      success: false,
      message: "The selected campaign does not support contributions.",
    };
  }

  const qrCodeExists = await verifyQrCodeAsset(data.qrCodeFileAssetId);

  if (!qrCodeExists) {
    return {
      success: false,
      message: "The selected QR code file could not be found.",
    };
  }

  const lastWallet = await prisma.campaignCryptoWallet.findFirst({
    where: { campaignId: data.campaignId },
    orderBy: { position: "desc" },
    select: { position: true },
  });

  await prisma.campaignCryptoWallet.create({
    data: {
      campaignId: data.campaignId,
      displayName: data.displayName,
      coinName: data.coinName,
      coinSymbol: data.coinSymbol.toUpperCase(),
      network: data.network,
      walletAddress: data.walletAddress,
      instructions: data.instructions || null,
      qrCodeFileAssetId: data.qrCodeFileAssetId || null,
      position: (lastWallet?.position ?? -1) + 1,
    },
  });

  revalidatePath(destinationsPath);

  return {
    success: true,
    message: "Cryptocurrency wallet added successfully.",
  };
}

export async function updateCampaignCryptoWalletAction(
  walletId: string,
  input: CryptoWalletInput,
): Promise<CryptoWalletResult> {
  await authorizeAdmin();

  const validation = cryptoWalletSchema.safeParse(input);

  if (!validation.success) {
    return {
      success: false,
      message: validation.error.issues[0]?.message ?? "Invalid wallet details.",
    };
  }

  const data = validation.data;

  const campaign = await verifyEligibleCampaign(data.campaignId);

  if (!campaign) {
    return {
      success: false,
      message: "The selected campaign does not support contributions.",
    };
  }

  const wallet = await prisma.campaignCryptoWallet.findFirst({
    where: {
      id: walletId,
      campaignId: data.campaignId,
    },
    select: { id: true },
  });

  if (!wallet) {
    return {
      success: false,
      message: "Wallet not found for this campaign.",
    };
  }

  const qrCodeExists = await verifyQrCodeAsset(data.qrCodeFileAssetId);

  if (!qrCodeExists) {
    return {
      success: false,
      message: "The selected QR code file could not be found.",
    };
  }

  await prisma.campaignCryptoWallet.update({
    where: { id: walletId },
    data: {
      displayName: data.displayName,
      coinName: data.coinName,
      coinSymbol: data.coinSymbol.toUpperCase(),
      network: data.network,
      walletAddress: data.walletAddress,
      instructions: data.instructions || null,
      qrCodeFileAssetId: data.qrCodeFileAssetId || null,
    },
  });

  revalidatePath(destinationsPath);

  return {
    success: true,
    message: "Cryptocurrency wallet updated successfully.",
  };
}

export async function toggleCampaignCryptoWalletAction(
  walletId: string,
  campaignId: string,
): Promise<CryptoWalletResult> {
  await authorizeAdmin();

  const wallet = await prisma.campaignCryptoWallet.findFirst({
    where: {
      id: walletId,
      campaignId,
    },
    select: {
      id: true,
      isActive: true,
    },
  });

  if (!wallet) {
    return {
      success: false,
      message: "Cryptocurrency wallet not found.",
    };
  }

  await prisma.campaignCryptoWallet.update({
    where: { id: walletId },
    data: { isActive: !wallet.isActive },
  });

  revalidatePath(destinationsPath);

  return {
    success: true,
    message: `Wallet ${wallet.isActive ? "deactivated" : "activated"} successfully.`,
  };
}

export async function deleteCampaignCryptoWalletAction(
  walletId: string,
  campaignId: string,
): Promise<CryptoWalletResult> {
  await authorizeAdmin();

  const wallet = await prisma.campaignCryptoWallet.findFirst({
    where: {
      id: walletId,
      campaignId,
    },
    select: { id: true },
  });

  if (!wallet) {
    return {
      success: false,
      message: "Cryptocurrency wallet not found.",
    };
  }

  const paymentCount = await prisma.campaignSupportPayment.count({
    where: { cryptoWalletId: walletId },
  });

  if (paymentCount > 0) {
    return {
      success: false,
      message:
        "This wallet has payment history and cannot be deleted. Deactivate it instead.",
    };
  }

  await prisma.campaignCryptoWallet.delete({
    where: { id: walletId },
  });

  revalidatePath(destinationsPath);

  return {
    success: true,
    message: "Cryptocurrency wallet deleted successfully.",
  };
}

export async function registerCampaignCryptoQrCodeAction(
  input: CryptoQrUploadInput,
): Promise<
  | {
      success: true;
      message: string;
      assetId: string;
      url: string;
      name: string;
    }
  | { success: false; message: string }
> {
  await authorizeAdmin();

  const validation = cryptoQrUploadSchema.safeParse(input);

  if (!validation.success) {
    return {
      success: false,
      message:
        validation.error.issues[0]?.message ?? "Invalid QR image upload.",
    };
  }

  const file = validation.data;

  const existingAsset = await prisma.fileAsset.findUnique({
    where: { storageKey: file.key },
    select: {
      id: true,
      url: true,
      originalName: true,
    },
  });

  if (existingAsset) {
    return {
      success: true,
      message: "QR image registered successfully.",
      assetId: existingAsset.id,
      url: existingAsset.url ?? file.url,
      name: existingAsset.originalName,
    };
  }

  const asset = await prisma.fileAsset.create({
    data: {
      fileName: file.name,
      originalName: file.name,
      mimeType: file.type,
      size: file.size,
      storageKey: file.key,
      url: file.url,
      provider: "uploadthing",
    },
    select: {
      id: true,
      url: true,
      originalName: true,
    },
  });

  return {
    success: true,
    message: "QR image registered successfully.",
    assetId: asset.id,
    url: asset.url ?? file.url,
    name: asset.originalName,
  };
}
