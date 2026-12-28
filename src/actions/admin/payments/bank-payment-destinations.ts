"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/src/lib/prisma";
import { UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import {
  bankAccountSchema,
  type BankAccountInput,
} from "@/src/lib/zodValidations/bank-payment-destination";

type BankAccountResult = {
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

export async function createCampaignBankAccountAction(
  input: BankAccountInput,
): Promise<BankAccountResult> {
  await authorizeAdmin();

  const validation = bankAccountSchema.safeParse(input);

  if (!validation.success) {
    return {
      success: false,
      message:
        validation.error.issues[0]?.message ?? "Invalid bank account details.",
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

  const lastAccount = await prisma.campaignBankAccount.findFirst({
    where: { campaignId: data.campaignId },
    orderBy: { position: "desc" },
    select: { position: true },
  });

  await prisma.campaignBankAccount.create({
    data: {
      campaignId: data.campaignId,
      displayName: data.displayName,
      bankName: data.bankName,
      accountName: data.accountName,
      accountNumber: data.accountNumber,
      currency: data.currency.toUpperCase(),
      country: data.country,
      instructions: data.instructions || null,
      position: (lastAccount?.position ?? -1) + 1,
    },
  });

  revalidatePath(destinationsPath);

  return {
    success: true,
    message: "Bank account added successfully.",
  };
}

export async function updateCampaignBankAccountAction(
  accountId: string,
  input: BankAccountInput,
): Promise<BankAccountResult> {
  await authorizeAdmin();

  const validation = bankAccountSchema.safeParse(input);

  if (!validation.success) {
    return {
      success: false,
      message:
        validation.error.issues[0]?.message ?? "Invalid bank account details.",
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

  const account = await prisma.campaignBankAccount.findFirst({
    where: {
      id: accountId,
      campaignId: data.campaignId,
    },
    select: { id: true },
  });

  if (!account) {
    return {
      success: false,
      message: "Bank account not found for this campaign.",
    };
  }

  await prisma.campaignBankAccount.update({
    where: { id: accountId },
    data: {
      displayName: data.displayName,
      bankName: data.bankName,
      accountName: data.accountName,
      accountNumber: data.accountNumber,
      currency: data.currency.toUpperCase(),
      country: data.country,
      instructions: data.instructions || null,
    },
  });

  revalidatePath(destinationsPath);

  return {
    success: true,
    message: "Bank account updated successfully.",
  };
}

export async function toggleCampaignBankAccountAction(
  accountId: string,
  campaignId: string,
): Promise<BankAccountResult> {
  await authorizeAdmin();

  const account = await prisma.campaignBankAccount.findFirst({
    where: {
      id: accountId,
      campaignId,
    },
    select: {
      id: true,
      isActive: true,
    },
  });

  if (!account) {
    return {
      success: false,
      message: "Bank account not found.",
    };
  }

  await prisma.campaignBankAccount.update({
    where: { id: accountId },
    data: { isActive: !account.isActive },
  });

  revalidatePath(destinationsPath);

  return {
    success: true,
    message: `Bank account ${account.isActive ? "deactivated" : "activated"} successfully.`,
  };
}

export async function deleteCampaignBankAccountAction(
  accountId: string,
  campaignId: string,
): Promise<BankAccountResult> {
  await authorizeAdmin();

  const account = await prisma.campaignBankAccount.findFirst({
    where: {
      id: accountId,
      campaignId,
    },
    select: { id: true },
  });

  if (!account) {
    return {
      success: false,
      message: "Bank account not found.",
    };
  }

  const paymentCount = await prisma.campaignSupportPayment.count({
    where: { bankAccountId: accountId },
  });

  if (paymentCount > 0) {
    return {
      success: false,
      message:
        "This account has payment history and cannot be deleted. Deactivate it instead.",
    };
  }

  await prisma.campaignBankAccount.delete({
    where: { id: accountId },
  });

  revalidatePath(destinationsPath);

  return {
    success: true,
    message: "Bank account deleted successfully.",
  };
}
