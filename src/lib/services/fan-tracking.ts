import prisma from "@/src/lib/prisma";
import type { FanTrackingDTO } from "../types/dto/fan-tracking.dto";

export async function getFanTrackingByReference(
  referenceCode: string,
): Promise<FanTrackingDTO | null> {
  const submission = await prisma.campaignSubmission.findUnique({
    where: {
      referenceCode: referenceCode.trim().toUpperCase(),
    },
    select: {
      referenceCode: true,
      status: true,
      winningStatus: true,
      submittedAt: true,
      updatedAt: true,
      reviewedAt: true,
      winningConfirmedAt: true,

      fan: {
        select: {
          firstName: true,
          lastName: true,
        },
      },

      campaign: {
        select: {
          type: true,
          title: true,
          description: true,
          coverImageFileAsset: {
            select: {
              url: true,
              originalName: true,
            },
          },
          campaignEventDetails: {
            select: {
              tourName: true,
              venue: true,
              city: true,
              state: true,
              country: true,
              eventStartsAt: true,
              eventEndsAt: true,
              timezone: true,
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
      },

      statusHistory: {
        orderBy: {
          createdAt: "asc",
        },
        select: {
          previousStatus: true,
          newStatus: true,
          note: true,
          createdAt: true,
        },
      },

      stageProgress: {
        orderBy: {
          campaignStage: {
            position: "asc",
          },
        },
        select: {
          status: true,
          startedAt: true,
          completedAt: true,
          adminNotes: true,
          campaignStage: {
            select: {
              title: true,
              description: true,
              position: true,
            },
          },
        },
      },

      instructions: {
        orderBy: {
          position: "asc",
        },
        select: {
          id: true,
          title: true,
          description: true,
          details: true,
          status: true,
          issuedAt: true,
          settledAt: true,
        },
      },

      prizes: {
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
          imageFileAsset: {
            select: {
              url: true,
              originalName: true,
            },
          },
          fulfillment: {
            select: {
              type: true,
              status: true,
              description: true,
              completedAt: true,
              delivery: {
                select: {
                  status: true,
                  courierName: true,
                  trackingNumber: true,
                  trackingUrl: true,
                  dispatchedAt: true,
                  estimatedAt: true,
                  deliveredAt: true,
                  deliveryNotes: true,
                  updates: {
                    orderBy: {
                      createdAt: "asc",
                    },
                    select: {
                      status: true,
                      title: true,
                      description: true,
                      location: true,
                      createdAt: true,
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

  if (!submission) {
    return null;
  }

  const canShowPrizes =
    submission.campaign.type === "GIVEAWAY" &&
    submission.status === "APPROVED" &&
    submission.winningStatus === "WON";

  const event = submission.campaign.campaignEventDetails;

  const supportEnabled =
    submission.campaign.type === "EVENT" && event?.supportEnabled === true;

  return {
    referenceCode: submission.referenceCode,
    status: submission.status,
    winningStatus: submission.winningStatus,
    submittedAt: submission.submittedAt.toISOString(),
    updatedAt: submission.updatedAt.toISOString(),
    reviewedAt: submission.reviewedAt?.toISOString() ?? null,
    winningConfirmedAt: submission.winningConfirmedAt?.toISOString() ?? null,

    fan: {
      firstName: submission.fan.firstName,
      lastName: submission.fan.lastName,
    },

    campaign: {
      type: submission.campaign.type,
      title: submission.campaign.title,
      description: submission.campaign.description,
      coverImage: submission.campaign.coverImageFileAsset?.url
        ? {
            url: submission.campaign.coverImageFileAsset.url,
            name: submission.campaign.coverImageFileAsset.originalName,
          }
        : null,
      event: event
        ? {
            tourName: event.tourName,
            venue: event.venue,
            city: event.city,
            state: event.state,
            country: event.country,
            startsAt: event.eventStartsAt?.toISOString() ?? null,
            endsAt: event.eventEndsAt?.toISOString() ?? null,
            timezone: event.timezone,
            support: {
              enabled: supportEnabled,
              description: supportEnabled ? event.supportDescription : null,
              suggestedAmount: supportEnabled
                ? (event.suggestedAmount?.toNumber() ?? null)
                : null,
              currency: event.supportCurrency,
              bankAccounts: supportEnabled
                ? submission.campaign.campaignBankAccounts
                : [],
              cryptoWallets: supportEnabled
                ? submission.campaign.campaignCryptoWallets.map((wallet) => ({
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
                  }))
                : [],
            },
          }
        : null,
    },

    statusHistory: submission.statusHistory.map((history) => ({
      previousStatus: history.previousStatus,
      newStatus: history.newStatus,
      note: history.note,
      createdAt: history.createdAt.toISOString(),
    })),

    stageProgress: submission.stageProgress.map((stage) => ({
      status: stage.status,
      startedAt: stage.startedAt?.toISOString() ?? null,
      completedAt: stage.completedAt?.toISOString() ?? null,
      adminNotes: stage.adminNotes,
      stage: {
        title: stage.campaignStage.title,
        description: stage.campaignStage.description,
        position: stage.campaignStage.position,
      },
    })),

    instructions: submission.instructions.map((instruction) => ({
      id: instruction.id,
      title: instruction.title,
      description: instruction.description,
      details: instruction.details,
      status: instruction.status,
      issuedAt: instruction.issuedAt.toISOString(),
      settledAt: instruction.settledAt?.toISOString() ?? null,
    })),

    prizes: canShowPrizes
      ? submission.prizes.map((prize) => ({
          id: prize.id,
          name: prize.name,
          description: prize.description,
          type: prize.type,
          quantity: prize.quantity,
          assignedAt: prize.assignedAt.toISOString(),
          image: prize.imageFileAsset?.url
            ? {
                url: prize.imageFileAsset.url,
                name: prize.imageFileAsset.originalName,
              }
            : null,
          fulfillment: prize.fulfillment
            ? {
                type: prize.fulfillment.type,
                status: prize.fulfillment.status,
                description: prize.fulfillment.description,
                completedAt:
                  prize.fulfillment.completedAt?.toISOString() ?? null,
                delivery: prize.fulfillment.delivery
                  ? {
                      status: prize.fulfillment.delivery.status,
                      courierName: prize.fulfillment.delivery.courierName,
                      trackingNumber: prize.fulfillment.delivery.trackingNumber,
                      trackingUrl: prize.fulfillment.delivery.trackingUrl,
                      dispatchedAt:
                        prize.fulfillment.delivery.dispatchedAt?.toISOString() ??
                        null,
                      estimatedAt:
                        prize.fulfillment.delivery.estimatedAt?.toISOString() ??
                        null,
                      deliveredAt:
                        prize.fulfillment.delivery.deliveredAt?.toISOString() ??
                        null,
                      deliveryNotes: prize.fulfillment.delivery.deliveryNotes,
                      updates: prize.fulfillment.delivery.updates.map(
                        (update) => ({
                          status: update.status,
                          title: update.title,
                          description: update.description,
                          location: update.location,
                          createdAt: update.createdAt.toISOString(),
                        }),
                      ),
                    }
                  : null,
              }
            : null,
        }))
      : [],
  };
}
