"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/src/lib/prisma";
import {
  FulfillmentStatus,
  FulfillmentType,
  UserRole,
} from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import { DeliveryStatus } from "@/src/generated/prisma/enums";

type UpdateDeliveryInput = {
  deliveryId: string;
  courierName?: string;
  trackingNumber?: string;
  trackingUrl?: string;
  dispatchedAt?: string;
  estimatedAt?: string;
  proofOfDelivery?: string;
  deliveryNotes?: string;
};

type AddDeliveryUpdateInput = {
  deliveryId: string;
  status: DeliveryStatus;
  description?: string;
  location?: string;
};

type ActionResult = {
  success: boolean;
  message: string;
};

type StartFulfilmentInput = {
  prizeId: string;
  type: FulfillmentType;
  description?: string;
};

const fulfilmentStatuses = Object.values(FulfillmentStatus);
const fulfilmentTypes = Object.values(FulfillmentType);

function refreshFulfilment(referenceCode?: string) {
  revalidatePath("/account/dashboard/admin/fulfilment");
  revalidatePath("/account/dashboard/admin/progress");

  if (referenceCode) {
    revalidatePath(`/track/${referenceCode}`);
  }
}

export async function startPrizeFulfilmentAction(
  input: StartFulfilmentInput,
): Promise<ActionResult> {
  try {
    await requireRole({ roles: [UserRole.ADMIN] });

    const prizeId = input.prizeId?.trim();
    const description = input.description?.trim() || null;

    if (!prizeId) {
      return { success: false, message: "Prize ID is required." };
    }

    if (!fulfilmentTypes.includes(input.type)) {
      return { success: false, message: "Invalid fulfilment method." };
    }

    if (description && description.length > 2000) {
      return {
        success: false,
        message: "Description cannot exceed 2,000 characters.",
      };
    }

    const result = await prisma.$transaction(async (tx) => {
      const prize = await tx.submissionPrize.findUnique({
        where: { id: prizeId },
        select: {
          id: true,
          fulfillment: {
            select: {
              id: true,
            },
          },
          submission: {
            select: {
              referenceCode: true,
              status: true,
              winningStatus: true,
              campaign: {
                select: {
                  type: true,
                },
              },
            },
          },
        },
      });

      if (!prize) {
        throw new Error("Prize not found.");
      }

      if (
        prize.submission.status !== "APPROVED" ||
        prize.submission.winningStatus !== "WON" ||
        prize.submission.campaign.type !== "GIVEAWAY"
      ) {
        throw new Error(
          "Fulfilment is only available for approved giveaway winners.",
        );
      }

      if (prize.fulfillment) {
        throw new Error("Fulfilment has already been started for this prize.");
      }

      await tx.giveawayFulfillment.create({
        data: {
          prizeId: prize.id,
          type: input.type,
          description,
          ...(input.type === FulfillmentType.PHYSICAL_DELIVERY
            ? {
                delivery: {
                  create: {},
                },
              }
            : {}),
        },
      });

      return {
        referenceCode: prize.submission.referenceCode,
      };

    });

    refreshFulfilment(result.referenceCode);

    return {
      success: true,
      message: "Prize fulfilment has been started.",
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to start prize fulfilment.",
    };
  }
}

export async function updatePrizeFulfilmentAction(
  fulfilmentId: string,
  status: FulfillmentStatus,
  description?: string,
): Promise<ActionResult> {
  try {
    await requireRole({ roles: [UserRole.ADMIN] });

    if (!fulfilmentId?.trim()) {
      return { success: false, message: "Fulfilment ID is required." };
    }

    if (!fulfilmentStatuses.includes(status)) {
      return { success: false, message: "Invalid fulfilment status." };
    }

    const cleanDescription = description?.trim();

    if (cleanDescription && cleanDescription.length > 2000) {
      return {
        success: false,
        message: "Description cannot exceed 2,000 characters.",
      };
    }

    const result = await prisma.$transaction(async (tx) => {
      const fulfillment = await tx.giveawayFulfillment.findUnique({
        where: { id: fulfilmentId },
        select: {
          id: true,
          status: true,
          type: true,
          prize: {
            select: {
              submission: {
                select: {
                  referenceCode: true,
                  status: true,
                  winningStatus: true,
                },
              },
            },
          },
        },
      });

      if (!fulfillment) {
        throw new Error("Fulfilment record not found.");
      }

      if (
        fulfillment.prize.submission.status !== "APPROVED" ||
        fulfillment.prize.submission.winningStatus !== "WON"
      ) {
        throw new Error(
          "This prize is no longer eligible for fulfilment updates.",
        );
      }

      if (
        fulfillment.status === FulfillmentStatus.CANCELLED &&
        status !== FulfillmentStatus.CANCELLED
      ) {
        throw new Error("Cancelled fulfilment cannot be reopened.");
      }

      if (
        fulfillment.status === FulfillmentStatus.FAILED &&
        status !== FulfillmentStatus.FAILED
      ) {
        throw new Error("Failed fulfilment cannot be reopened.");
      }

      await tx.giveawayFulfillment.update({
        where: { id: fulfillment.id },
        data: {
          status,
          ...(description !== undefined
            ? { description: cleanDescription || null }
            : {}),
          completedAt:
            status === FulfillmentStatus.COMPLETED ? new Date() : null,
        },
      });

      return fulfillment.prize.submission.referenceCode;

    });

    refreshFulfilment(result);

    return {
      success: true,
      message: "Fulfilment has been updated.",
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Unable to update fulfilment.",
    };
  }
}

function parseOptionalDate(value?: string) {
  if (!value?.trim()) return null;

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    throw new Error("Invalid delivery date.");
  }

  return date;
}

export async function updatePrizeDeliveryAction(
  input: UpdateDeliveryInput,
): Promise<ActionResult> {
  try {
    await requireRole({ roles: [UserRole.ADMIN] });

    if (!input.deliveryId?.trim()) {
      return { success: false, message: "Delivery ID is required." };
    }

    const courierName = input.courierName?.trim() || null;
    const trackingNumber = input.trackingNumber?.trim() || null;
    const trackingUrl = input.trackingUrl?.trim() || null;
    const proofOfDelivery = input.proofOfDelivery?.trim() || null;
    const deliveryNotes = input.deliveryNotes?.trim() || null;

    if (courierName && courierName.length > 150) {
      return { success: false, message: "Courier name is too long." };
    }

    if (trackingNumber && trackingNumber.length > 150) {
      return { success: false, message: "Tracking number is too long." };
    }

    if (deliveryNotes && deliveryNotes.length > 2000) {
      return { success: false, message: "Delivery notes are too long." };
    }

    if (proofOfDelivery && proofOfDelivery.length > 1000) {
      return { success: false, message: "Proof of delivery URL is too long." };
    }

    if (trackingUrl) {
      try {
        const url = new URL(trackingUrl);

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error();
        }
      } catch {
        return { success: false, message: "Enter a valid tracking URL." };
      }
    }

    const dispatchedAt = parseOptionalDate(input.dispatchedAt);
    const estimatedAt = parseOptionalDate(input.estimatedAt);

    const delivery = await prisma.delivery.findUnique({
      where: { id: input.deliveryId },
      select: {
        id: true,
        fulfillment: {
          select: {
            type: true,
            prize: {
              select: {
                submission: {
                  select: {
                    referenceCode: true,
                    status: true,
                    winningStatus: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!delivery) {
      return { success: false, message: "Delivery record not found." };
    }

    if (delivery.fulfillment.type !== FulfillmentType.PHYSICAL_DELIVERY) {
      return {
        success: false,
        message: "Delivery details are only available for physical delivery.",
      };
    }

    if (
      delivery.fulfillment.prize.submission.status !== "APPROVED" ||
      delivery.fulfillment.prize.submission.winningStatus !== "WON"
    ) {
      return {
        success: false,
        message: "This prize is no longer eligible for delivery updates.",
      };
    }

    await prisma.delivery.update({
      where: { id: delivery.id },
      data: {
        courierName,
        trackingNumber,
        trackingUrl,
        dispatchedAt,
        estimatedAt,
        proofOfDelivery,
        deliveryNotes,
      },
    });

    refreshFulfilment(delivery.fulfillment.prize.submission.referenceCode);

    return {
      success: true,
      message: "Delivery details saved successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to save delivery details.",
    };
  }
}

export async function addPrizeDeliveryUpdateAction(
  input: AddDeliveryUpdateInput,
): Promise<ActionResult> {
  try {
    await requireRole({ roles: [UserRole.ADMIN] });

    if (!input.deliveryId?.trim()) {
      return { success: false, message: "Delivery ID is required." };
    }

    if (!Object.values(DeliveryStatus).includes(input.status)) {
      return { success: false, message: "Invalid delivery status." };
    }

    const description = input.description?.trim() || null;
    const location = input.location?.trim() || null;

    if (description && description.length > 2000) {
      return { success: false, message: "Update description is too long." };
    }

    if (location && location.length > 200) {
      return { success: false, message: "Location is too long." };
    }

    const result = await prisma.$transaction(async (tx) => {
      const delivery = await tx.delivery.findUnique({
        where: { id: input.deliveryId },
        select: {
          id: true,
          fulfillment: {
            select: {
              type: true,
              prize: {
                select: {
                  submission: {
                    select: {
                        referenceCode: true,
                      status: true,
                      winningStatus: true,
                    },
                  },
                },
              },
            },
          },
        },
      });

      if (!delivery) {
        throw new Error("Delivery record not found.");
      }

      if (delivery.fulfillment.type !== FulfillmentType.PHYSICAL_DELIVERY) {
        throw new Error("This prize does not use physical delivery.");
      }

      if (
        delivery.fulfillment.prize.submission.status !== "APPROVED" ||
        delivery.fulfillment.prize.submission.winningStatus !== "WON"
      ) {
        throw new Error(
          "This prize is no longer eligible for delivery updates.",
        );
      }

      const now = new Date();

      await tx.delivery.update({
        where: { id: delivery.id },
        data: {
          status: input.status,
          ...(input.status === DeliveryStatus.DISPATCHED ||
          input.status === DeliveryStatus.IN_TRANSIT ||
          input.status === DeliveryStatus.OUT_FOR_DELIVERY
            ? { dispatchedAt: now }
            : {}),
          ...(input.status === DeliveryStatus.DELIVERED
            ? { deliveredAt: now }
            : {}),
        },
      });

      await tx.deliveryUpdate.create({
        data: {
          deliveryId: delivery.id,
          status: input.status,
          description,
          location,
        },
      });

      return delivery.fulfillment.prize.submission.referenceCode;

    });

    refreshFulfilment(result);

    return {
      success: true,
      message: "Delivery progress recorded successfully.",
    };
  } catch (error) {
    return {
      success: false,
      message:
        error instanceof Error
          ? error.message
          : "Unable to record delivery progress.",
    };
  }
}
