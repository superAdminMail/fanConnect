"use server";

import prisma from "@/src/lib/prisma";
import { generateFanReference } from "@/src/lib/services/generate-fan-reference";
import {
  createFanRegistrationSchema,
  type FanRegistrationInput,
} from "@/src/lib/zodValidations/fan-registration";
import { Prisma } from "@/src/generated/prisma/client";
import { normalizePhoneNumber } from "@/src/lib/services/phone-normalization";
import {
  findCampaignAccessByToken,
  getCampaignAccessStatus,
  getCampaignAccessStatusMessage,
} from "@/src/lib/services/generate-campaign-access";
import type { FanRegistrationState } from "@/src/lib/types/actions";

export async function createFanRegistrationAction(
  _previousState: FanRegistrationState,
  formData: FormData,
): Promise<FanRegistrationState> {
  const accessToken = formData.get("accessToken");

  if (typeof accessToken !== "string" || !accessToken.trim()) {
    return {
      status: "error",
      message: "This registration link is invalid.",
    };
  }

  const access = await findCampaignAccessByToken(accessToken);

  if (!access) {
    return {
      status: "error",
      message: "This registration link is invalid or inactive.",
    };
  }

  const initialStatus = getCampaignAccessStatus(access);
  if (initialStatus !== "ACTIVE") {
    return {
      status: "error",
      message: getCampaignAccessStatusMessage(initialStatus),
    };
  }

  const parsed = createFanRegistrationSchema(access.campaign.type).safeParse(
    Object.fromEntries(formData.entries()),
  );

  if (!parsed.success) {
    return {
      status: "error",
      message: "Please check the information you provided.",
      fieldErrors: parsed.error.flatten().fieldErrors,
    };
  }

  const registration = parsed.data;
  const email = registration.email?.trim().toLowerCase() || null;

  const normalizedPhone = normalizePhoneNumber(
    registration.phone,
    registration.country,
  );

  if (!normalizedPhone.success) {
    return {
      status: "error",
      message: "Please check your phone number.",
      fieldErrors: {
        phone: [normalizedPhone.message],
      },
    };
  }

  const phone = normalizedPhone.phoneNumber;

  if (!email && !phone) {
    return {
      status: "error",
      message: "Please provide an email address or phone number.",
      fieldErrors: {
        email: ["An email address or phone number is required."],
        phone: ["An email address or phone number is required."],
      },
    };
  }

  const addressLine1 = registration.addressLine1?.trim() || null;
  const addressLine2 = registration.addressLine2?.trim() || null;
  const city = registration.city?.trim() || null;
  const state = registration.state?.trim() || null;
  const postalCode = registration.postalCode?.trim() || null;
  const country = registration.country?.trim() || null;

  try {
    return await prisma.$transaction(async (tx) => {
      const transactionNow = new Date();

      const currentAccess = await tx.campaignAccess.findUnique({
        where: { id: access.id },
        select: {
          isActive: true,
          expiresAt: true,
          maxUses: true,
          usageCount: true,
          campaign: {
            select: {
              status: true,
              startsAt: true,
              endsAt: true,
            },
          },
        },
      });

      if (!currentAccess) {
        return {
          status: "error",
          message: "This registration link is invalid or inactive.",
        };
      }

      const currentStatus = getCampaignAccessStatus(
        currentAccess,
        transactionNow,
      );
      if (currentStatus !== "ACTIVE") {
        return {
          status: "error",
          message: getCampaignAccessStatusMessage(currentStatus),
        };
      }

      const reference = await generateFanReference(tx, {
        campaignId: access.campaignId,
        email,
        phone,
      });

      if (!reference.available) {
        return {
          status: "error",
          message: reference.message,
        };
      }

      const usageUpdate = await tx.campaignAccess.updateMany({
        where: {
          id: access.id,
          isActive: true,
          maxUses: currentAccess.maxUses,
          ...(currentAccess.maxUses !== null
            ? { usageCount: { lt: currentAccess.maxUses } }
            : {}),
        },
        data: {
          usageCount: { increment: 1 },
          lastUsedAt: transactionNow,
        },
      });

      if (usageUpdate.count === 0) {
        throw new Error("REGISTRATION_LINK_LIMIT_REACHED");
      }

      const fan = await tx.fan.create({
        data: {
          firstName: registration.firstName,
          lastName: registration.lastName,
          email,
          phone,
          addressLine1,
          addressLine2,
          city,
          state,
          postalCode,
          country,
        },
        select: {
          id: true,
          firstName: true,
        },
      });

      await tx.campaignSubmission.create({
        data: {
          referenceCode: reference.referenceCode,
          fanId: fan.id,
          campaignId: access.campaignId,
          accessId: access.id,
          emailKey: email,
          phoneKey: phone,
          deliveryAddressLine1: addressLine1,
          deliveryAddressLine2: addressLine2,
          deliveryCity: city,
          deliveryState: state,
          deliveryPostalCode: postalCode,
          deliveryCountry: country,
        },
      });

      return {
        status: "success",
        message: "Your registration was submitted successfully.",
        referenceCode: reference.referenceCode,
        firstName: fan.firstName,
        campaignTitle: access.campaign.title,
      };
    });
  } catch (error) {
    if (
      error instanceof Error &&
      error.message === "REGISTRATION_LINK_LIMIT_REACHED"
    ) {
      return {
        status: "error",
        message: "This registration link has reached its usage limit.",
      };
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const target = error.meta?.target;
      const targetFields = Array.isArray(target)
        ? target
        : typeof target === "string"
          ? [target]
          : [];

      if (
        targetFields.includes("emailKey") ||
        targetFields.includes("phoneKey") ||
        targetFields.includes("campaignId_emailKey") ||
        targetFields.includes("campaignId_phoneKey") ||
        targetFields.includes("fanId_campaignId")
      ) {
        return {
          status: "error",
          message: "You have already registered for this campaign.",
        };
      }

      if (targetFields.includes("referenceCode")) {
        return {
          status: "error",
          message:
            "We could not generate a unique reference number. Please try again.",
        };
      }
    }

    return {
      status: "error",
      message: "We could not complete your registration. Please try again.",
    };
  }
}
