import { Prisma } from "@/src/generated/prisma/client";
import { randomBytes } from "node:crypto";

type ReferenceCheckInput = {
  campaignId: string;
  email?: string | null;
  phone?: string | null;
};

type ReferenceCheckResult =
  | {
      available: true;
      referenceCode: string;
    }
  | {
      available: false;
      message: string;
    };

function normalizeEmail(email?: string | null) {
  return email?.trim().toLowerCase() || null;
}

function normalizePhone(phone?: string | null) {
  return phone?.trim() || null;
}

function generateReferenceCode() {
  const year = new Date().getFullYear();
  const uniquePart = randomBytes(6).toString("hex").toUpperCase();

  return `FAN-${year}-${uniquePart}`;
}

export async function generateFanReference(
  tx: Prisma.TransactionClient,
  input: ReferenceCheckInput,
): Promise<ReferenceCheckResult> {
  const email = normalizeEmail(input.email);
  const phone = normalizePhone(input.phone);

  if (!email && !phone) {
    return {
      available: false,
      message: "An email address or phone number is required.",
    };
  }

  const contactConditions = [
    ...(email ? [{ email }] : []),
    ...(phone ? [{ phone }] : []),
  ];

  const existingSubmission = await tx.campaignSubmission.findFirst({
    where: {
      campaignId: input.campaignId,
      fan: {
        is: {
          OR: contactConditions,
        },
      },
    },
    select: {
      referenceCode: true,
    },
  });

  if (existingSubmission) {
    return {
      available: false,
      message: "You have already registered for this campaign.",
    };
  }

  for (let attempt = 0; attempt < 5; attempt++) {
    const referenceCode = generateReferenceCode();

    const existingReference = await tx.campaignSubmission.findUnique({
      where: { referenceCode },
      select: { id: true },
    });

    if (!existingReference) {
      return {
        available: true,
        referenceCode,
      };
    }
  }

  return {
    available: false,
    message: "We could not generate a reference number. Please try again.",
  };
}
