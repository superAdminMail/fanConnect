import prisma from "@/src/lib/prisma";
import { UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import type {
  AdminFulfilmentDTO,
  AdminFulfilmentRecordDTO,
  AdminFulfilmentStatus,
  AdminFulfilmentType,
  AdminDeliveryStatus,
} from "@/src/lib/types/dto/admin-fulfilment.dto";

export async function getAdminFulfilment(): Promise<AdminFulfilmentDTO> {
  await requireRole({ roles: [UserRole.ADMIN] });

  const prizes = await prisma.submissionPrize.findMany({
    where: {
      submission: {
        status: "APPROVED",
        winningStatus: "WON",
        campaign: {
          type: "GIVEAWAY",
        },
      },
    },
    orderBy: {
      assignedAt: "desc",
    },
    select: {
      id: true,
      name: true,
      description: true,
      type: true,
      quantity: true,
      assignedAt: true,
      images: {
        orderBy: {
          position: "asc",
        },
        select: {
          id: true,
          fileAsset: {
            select: {
              id: true,
              url: true,
              originalName: true,
            },
          },
        },
      },
      submission: {
        select: {
          id: true,
          referenceCode: true,
          fan: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
              addressLine1: true,
              addressLine2: true,
              city: true,
              state: true,
              postalCode: true,
              country: true,
            },
          },
          campaign: {
            select: {
              id: true,
              title: true,
            },
          },
        },
      },
      fulfillment: {
        select: {
          id: true,
          type: true,
          status: true,
          description: true,
          completedAt: true,
          delivery: {
            select: {
              id: true,
              status: true,
              courierName: true,
              trackingNumber: true,
              trackingUrl: true,
              dispatchedAt: true,
              estimatedAt: true,
              deliveredAt: true,
              proofOfDelivery: true,
              deliveryNotes: true,
              updates: {
                orderBy: {
                  createdAt: "desc",
                },
                select: {
                  id: true,
                  status: true,
                  title: true,
                  description: true,
                  location: true,
                  createdAt: true,
                  createdBy: {
                    select: {
                      id: true,
                      name: true,
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
  });

  const records: AdminFulfilmentRecordDTO[] = prizes.map((prize) => {
    const fulfillment = prize.fulfillment;
    const delivery = fulfillment?.delivery;

    return {
      id: fulfillment?.id ?? null,
      type: (fulfillment?.type as AdminFulfilmentType) ?? null,
      status: (fulfillment?.status as AdminFulfilmentStatus) ?? null,
      description: fulfillment?.description ?? null,
      completedAt: fulfillment?.completedAt?.toISOString() ?? null,

      prize: {
        id: prize.id,
        name: prize.name,
        description: prize.description,
        type: prize.type,
        quantity: prize.quantity,
        images: prize.images.map((image) => ({
          id: image.fileAsset.id,
          url: image.fileAsset.url,
          name: image.fileAsset.originalName,
        })),
        assignedAt: prize.assignedAt.toISOString(),
      },

      submission: {
        id: prize.submission.id,
        referenceCode: prize.submission.referenceCode,
        fan: {
          id: prize.submission.fan.id,
          firstName: prize.submission.fan.firstName,
          lastName: prize.submission.fan.lastName,
          email: prize.submission.fan.email,
          phone: prize.submission.fan.phone,
        },
        campaign: {
          id: prize.submission.campaign.id,
          title: prize.submission.campaign.title,
        },
        deliveryAddress: {
          addressLine1: prize.submission.fan.addressLine1,
          addressLine2: prize.submission.fan.addressLine2,
          city: prize.submission.fan.city,
          state: prize.submission.fan.state,
          postalCode: prize.submission.fan.postalCode,
          country: prize.submission.fan.country,
        },
      },

      delivery: delivery
        ? {
            id: delivery.id,
            status: delivery.status as AdminDeliveryStatus,
            courierName: delivery.courierName,
            trackingNumber: delivery.trackingNumber,
            trackingUrl: delivery.trackingUrl,
            dispatchedAt: delivery.dispatchedAt?.toISOString() ?? null,
            estimatedAt: delivery.estimatedAt?.toISOString() ?? null,
            deliveredAt: delivery.deliveredAt?.toISOString() ?? null,
            proofOfDelivery: delivery.proofOfDelivery,
            deliveryNotes: delivery.deliveryNotes,
            updates: delivery.updates.map((update) => ({
              id: update.id,
              status: update.status as AdminDeliveryStatus,
              title: update.title,
              description: update.description,
              location: update.location,
              createdAt: update.createdAt.toISOString(),
              createdBy: update.createdBy
                ? {
                    id: update.createdBy.id,
                    name: update.createdBy.name,
                  }
                : null,
            })),
          }
        : null,
    };
  });

  return {
    stats: {
      totalPrizes: records.length,
      awaitingSetup: records.filter((record) => !record.id).length,
      pending: records.filter((record) => record.status === "PENDING").length,
      inProgress: records.filter(
        (record) =>
          record.status === "INFORMATION_REQUIRED" ||
          record.status === "PREPARING" ||
          record.status === "READY" ||
          record.status === "IN_PROGRESS",
      ).length,
      completed: records.filter((record) => record.status === "COMPLETED")
        .length,
      issues: records.filter(
        (record) => record.status === "FAILED" || record.status === "CANCELLED",
      ).length,
    },
    records,
  };
}
