"use server";

import prisma from "@/src/lib/prisma";
import { generateFanReference } from "@/src/lib/services/generate-fan-reference";
import { createFanRegistrationSchema } from "@/src/lib/zodValidations/fan-registration";
import { Prisma } from "@/src/generated/prisma/client";
import { CampaignStatus } from "@/src/generated/prisma/enums";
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
  const country = registration.country.trim();
  const isGiveaway = access.campaign.type === "GIVEAWAY";

  const normalizedPhone = normalizePhoneNumber(registration.phone, country);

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

  const addressLine1 = isGiveaway
    ? registration.addressLine1?.trim() || null
    : null;
  const addressLine2 = isGiveaway
    ? registration.addressLine2?.trim() || null
    : null;
  const city = isGiveaway ? registration.city?.trim() || null : null;
  const state = isGiveaway ? registration.state?.trim() || null : null;
  const postalCode = isGiveaway
    ? registration.postalCode?.trim() || null
    : null;
  const deliveryCountry = isGiveaway
    ? registration.deliveryCountry?.trim() || null
    : null;

  const alreadyRegistered = (referenceCode: string): FanRegistrationState => ({
    status: "already_registered",
    message: "You're already registered for this campaign.",
    referenceCode,
    firstName: registration.firstName,
    campaignTitle: access.campaign.title,
  });

  const contactConflict = (): FanRegistrationState => ({
    status: "error",
    message:
      "Your email address and phone number appear to belong to different registrations. Please check your details.",
  });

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
        if (reference.reason === "ALREADY_REGISTERED") {
          return alreadyRegistered(reference.referenceCode);
        }

        if (reference.reason === "CONTACT_CONFLICT") {
          return contactConflict();
        }

        return {
          status: "error",
          message: reference.message,
        };
      }

      const existingFans = await tx.fan.findMany({
        where: {
          OR: [...(email ? [{ email }] : []), ...(phone ? [{ phone }] : [])],
        },
        select: {
          id: true,
          firstName: true,
          email: true,
          phone: true,
        },
        take: 2,
      });

      if (existingFans.length > 1) {
        return contactConflict();
      }

      const usageUpdate = await tx.campaignAccess.updateMany({
        where: {
          id: access.id,
          isActive: true,
          ...(currentAccess.expiresAt
            ? { expiresAt: { gt: transactionNow } }
            : {}),
          ...(currentAccess.maxUses !== null
            ? {
                maxUses: currentAccess.maxUses,
                usageCount: { lt: currentAccess.maxUses },
              }
            : {}),
          campaign: {
            status: CampaignStatus.ACTIVE,
            OR: [{ startsAt: null }, { startsAt: { lte: transactionNow } }],
            AND: [
              {
                OR: [{ endsAt: null }, { endsAt: { gt: transactionNow } }],
              },
            ],
          },
        },
        data: {
          usageCount: { increment: 1 },
          lastUsedAt: transactionNow,
        },
      });

      if (usageUpdate.count === 0) {
        throw new Error("CAMPAIGN_ACCESS_NO_LONGER_AVAILABLE");
      }

      const existingFan = existingFans[0];

      const fan = existingFan
        ? await tx.fan.update({
            where: { id: existingFan.id },
            data: {
              firstName: registration.firstName,
              lastName: registration.lastName,
              email: email ?? existingFan.email,
              phone: phone ?? existingFan.phone,
              country,
              ...(isGiveaway
                ? {
                    addressLine1,
                    addressLine2,
                    city,
                    state,
                    postalCode,
                  }
                : {}),
            },
            select: {
              id: true,
              firstName: true,
            },
          })
        : await tx.fan.create({
            data: {
              firstName: registration.firstName,
              lastName: registration.lastName,
              email,
              phone,
              country,
              addressLine1,
              addressLine2,
              city,
              state,
              postalCode,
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
          deliveryCountry,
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
      error.message === "CAMPAIGN_ACCESS_NO_LONGER_AVAILABLE"
    ) {
      return {
        status: "error",
        message:
          "This campaign is no longer accepting registrations. Please refresh the page.",
      };
    }

    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2002"
    ) {
      const existingSubmissions = await prisma.campaignSubmission.findMany({
        where: {
          campaignId: access.campaignId,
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

      if (existingSubmissions.length === 1) {
        return alreadyRegistered(existingSubmissions[0].referenceCode);
      }

      if (existingSubmissions.length > 1) {
        return contactConflict();
      }

      const target = error.meta?.target;
      const targetFields = Array.isArray(target)
        ? target
        : typeof target === "string"
          ? [target]
          : [];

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
