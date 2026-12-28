import {
  createCipheriv,
  createDecipheriv,
  createHash,
  randomBytes,
} from "node:crypto";

import type { Prisma } from "@/src/generated/prisma/client";
import { CampaignStatus, UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import prisma from "@/src/lib/prisma";

export type CampaignAccessStatus =
  | "ACTIVE"
  | "DEACTIVATED"
  | "EXPIRED"
  | "LIMIT_REACHED"
  | "CAMPAIGN_UNAVAILABLE";

export type CampaignAccessStateInput = {
  isActive: boolean;
  expiresAt: Date | null;
  maxUses: number | null;
  usageCount: number;
  campaign?: {
    status: CampaignStatus;
    startsAt: Date | null;
    endsAt: Date | null;
  };
};

export type CreateCampaignAccessInput = {
  campaignId: string;
  expiresAt?: Date | null;
  maxUses?: number | null;
};

export type CreateCampaignAccessResult = {
  id: string;
  campaignId: string;
  campaignTitle: string;
  accessToken: string;
  expiresAt: Date | null;
  maxUses: number | null;
  createdAt: Date;
};

function getEncryptionKey(): Buffer {
  const secret = process.env.CAMPAIGN_ACCESS_ENCRYPTION_KEY;

  if (!secret || !/^[a-fA-F0-9]{64}$/.test(secret)) {
    throw new Error("INVALID_CAMPAIGN_ACCESS_ENCRYPTION_KEY");
  }

  return Buffer.from(secret, "hex");
}

function generateAccessToken() {
  return randomBytes(32).toString("base64url");
}

export function hashAccessToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function getCampaignAccessStatus(
  access: CampaignAccessStateInput,
  now = new Date(),
): CampaignAccessStatus {
  if (!access.isActive) {
    return "DEACTIVATED";
  }

  if (access.expiresAt && access.expiresAt <= now) {
    return "EXPIRED";
  }

  if (access.maxUses !== null && access.usageCount >= access.maxUses) {
    return "LIMIT_REACHED";
  }

  if (access.campaign) {
    if (access.campaign.status !== CampaignStatus.ACTIVE) {
      return "CAMPAIGN_UNAVAILABLE";
    }

    if (access.campaign.startsAt && access.campaign.startsAt > now) {
      return "CAMPAIGN_UNAVAILABLE";
    }

    if (access.campaign.endsAt && access.campaign.endsAt <= now) {
      return "CAMPAIGN_UNAVAILABLE";
    }
  }

  return "ACTIVE";
}

export function getCampaignAccessStatusMessage(
  status: CampaignAccessStatus,
): string {
  switch (status) {
    case "DEACTIVATED":
      return "This registration link is invalid or inactive.";

    case "EXPIRED":
      return "This registration link has expired.";

    case "LIMIT_REACHED":
      return "This registration link has reached its usage limit.";

    case "CAMPAIGN_UNAVAILABLE":
      return "This campaign is not currently accepting registrations.";

    case "ACTIVE":
      return "";
  }
}

export function buildCampaignRegistrationUrl(accessToken: string): string {
  const applicationUrl = process.env.NEXT_PUBLIC_APP_URL;

  if (!applicationUrl) {
    throw new Error("APPLICATION_URL_NOT_CONFIGURED");
  }

  let baseUrl: URL;

  try {
    baseUrl = new URL(applicationUrl);
  } catch {
    throw new Error("INVALID_APPLICATION_URL");
  }

  return new URL(
    `/campaigns/${encodeURIComponent(accessToken)}`,
    baseUrl,
  ).toString();
}

export async function findCampaignAccessByToken(accessToken: string) {
  return prisma.campaignAccess.findUnique({
    where: { tokenHash: hashAccessToken(accessToken.trim()) },
    select: {
      id: true,
      campaignId: true,
      isActive: true,
      expiresAt: true,
      maxUses: true,
      usageCount: true,
      campaign: {
        select: {
          title: true,
          description: true,
          type: true,
          status: true,
          startsAt: true,
          endsAt: true,
          coverImageFileAsset: {
            select: { url: true },
          },
          campaignEventDetails: {
            select: {
              eventStartsAt: true,
              eventEndsAt: true,
            },
          },
        },
      },
    },
  });
}

function encryptAccessToken(token: string): string {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getEncryptionKey(), iv);

  const encrypted = Buffer.concat([
    cipher.update(token, "utf8"),
    cipher.final(),
  ]);

  return [
    "v1",
    iv.toString("base64url"),
    cipher.getAuthTag().toString("base64url"),
    encrypted.toString("base64url"),
  ].join(":");
}

export function decryptCampaignAccessToken(encryptedToken: string): string {
  const [version, ivValue, authTagValue, encryptedValue] =
    encryptedToken.split(":");

  if (
    !version ||
    !ivValue ||
    !authTagValue ||
    !encryptedValue ||
    version !== "v1"
  ) {
    throw new Error("INVALID_ENCRYPTED_CAMPAIGN_ACCESS_TOKEN");
  }

  const decipher = createDecipheriv(
    "aes-256-gcm",
    getEncryptionKey(),
    Buffer.from(ivValue, "base64url"),
  );

  decipher.setAuthTag(Buffer.from(authTagValue, "base64url"));

  return Buffer.concat([
    decipher.update(Buffer.from(encryptedValue, "base64url")),
    decipher.final(),
  ]).toString("utf8");
}

function validateInput(input: CreateCampaignAccessInput) {
  const campaignId = input.campaignId.trim();

  if (!campaignId) {
    throw new Error("CAMPAIGN_ID_REQUIRED");
  }

  if (
    input.maxUses !== undefined &&
    input.maxUses !== null &&
    (!Number.isSafeInteger(input.maxUses) || input.maxUses < 1)
  ) {
    throw new Error("INVALID_MAX_USES");
  }

  if (input.expiresAt) {
    const expiryTime = input.expiresAt.getTime();

    if (!Number.isFinite(expiryTime) || expiryTime <= Date.now()) {
      throw new Error("INVALID_EXPIRY_DATE");
    }
  }

  return campaignId;
}

export async function createCampaignAccessWithTransaction(
  tx: Prisma.TransactionClient,
  input: CreateCampaignAccessInput,
): Promise<CreateCampaignAccessResult> {
  await requireRole({ roles: [UserRole.ADMIN] });

  const campaignId = validateInput(input);
  const accessToken = generateAccessToken();

  const campaign = await tx.campaign.findUnique({
    where: { id: campaignId },
    select: {
      id: true,
      title: true,
    },
  });

  if (!campaign) {
    throw new Error("CAMPAIGN_NOT_FOUND");
  }

  const access = await tx.campaignAccess.create({
    data: {
      campaignId: campaign.id,
      tokenHash: hashAccessToken(accessToken),
      encryptedToken: encryptAccessToken(accessToken),
      expiresAt: input.expiresAt ?? null,
      maxUses: input.maxUses ?? null,
    },
    select: {
      id: true,
      campaignId: true,
      expiresAt: true,
      maxUses: true,
      createdAt: true,
    },
  });

  return {
    ...access,
    campaignTitle: campaign.title,
    accessToken,
  };
}

export async function createCampaignAccess(
  input: CreateCampaignAccessInput,
): Promise<CreateCampaignAccessResult> {
  return prisma.$transaction((tx) =>
    createCampaignAccessWithTransaction(tx, input),
  );
}
