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
      reason: "ALREADY_REGISTERED";
      referenceCode: string;
    }
  | {
      available: false;
      reason: "CONTACT_CONFLICT";
      message: string;
    }
  | {
      available: false;
      reason: "REFERENCE_UNAVAILABLE";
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
      reason: "REFERENCE_UNAVAILABLE",
      message: "An email address or phone number is required.",
    };
  }

  const existingSubmissions = await tx.campaignSubmission.findMany({
    where: {
      campaignId: input.campaignId,
      OR: [
        ...(email ? [{ emailKey: email }] : []),
        ...(phone ? [{ phoneKey: phone }] : []),
      ],
    },
    select: {
      referenceCode: true,
    },
    take: 2,
  });

  if (existingSubmissions.length > 1) {
    return {
      available: false,
      reason: "CONTACT_CONFLICT",
      message:
        "The email address and phone number match different registrations. Please check your details.",
    };
  }

  if (existingSubmissions.length === 1) {
    return {
      available: false,
      reason: "ALREADY_REGISTERED",
      referenceCode: existingSubmissions[0].referenceCode,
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
    reason: "REFERENCE_UNAVAILABLE",
    message: "We could not generate a reference number. Please try again.",
  };
}
