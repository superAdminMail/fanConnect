import prisma from "@/src/lib/prisma";
import type { FanTrackingDTO } from "../../types/dto/fan-tracking.dto";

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

      paymentMethodAssignment: {
        select: {
          paymentMethod: true,
          assignedAt: true,
          bankAccount: {
            select: {
              displayName: true,
              bankName: true,
              accountName: true,
              accountNumber: true,
              currency: true,
              country: true,
              accountType: true,
              routingNumber: true,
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
          cryptoWallet: {
            select: {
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

      supportPayments: {
        orderBy: {
          submittedAt: "desc",
        },
        select: {
          id: true,
          amount: true,
          currency: true,
          status: true,
          submittedAt: true,
          reviewedAt: true,
        },
      },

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
          mode: true,
          responseType: true,
          status: true,
          dueAt: true,
          issuedAt: true,
          settledAt: true,
          attachments: {
            orderBy: {
              position: "asc",
            },
            select: {
              id: true,
              fileAsset: {
                select: {
                  url: true,
                  originalName: true,
                  mimeType: true,
                  size: true,
                },
              },
            },
          },
          responses: {
            orderBy: {
              submittedAt: "asc",
            },
            select: {
              id: true,
              message: true,
              status: true,
              adminFeedback: true,
              submittedAt: true,
              reviewedAt: true,
              attachments: {
                select: {
                  id: true,
                  fileAsset: {
                    select: {
                      url: true,
                      originalName: true,
                      mimeType: true,
                      size: true,
                    },
                  },
                },
              },
            },
          },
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
          images: {
            orderBy: {
              position: "asc",
            },
            select: {
              id: true,
              position: true,
              fileAsset: {
                select: {
                  url: true,
                  originalName: true,
                },
              },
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

  const isApproved = submission.status === "APPROVED";
  const isGiveaway = submission.campaign.type === "GIVEAWAY";

  const canShowPrizes =
    isGiveaway && isApproved && submission.winningStatus === "WON";

  const event = submission.campaign.campaignEventDetails;

  const supportEnabled = !isGiveaway && event?.supportEnabled === true;

  const assignment =
    isApproved && supportEnabled ? submission.paymentMethodAssignment : null;

  const paymentMethodAssignment: FanTrackingDTO["paymentMethodAssignment"] =
    assignment?.paymentMethod === "BANK_TRANSFER" && assignment.bankAccount
      ? {
          paymentMethod: "BANK_TRANSFER",
          assignedAt: assignment.assignedAt.toISOString(),
          bankAccount: {
            displayName: assignment.bankAccount.displayName,
            bankName: assignment.bankAccount.bankName,
            accountName: assignment.bankAccount.accountName,
            accountNumber: assignment.bankAccount.accountNumber,
            currency: assignment.bankAccount.currency,
            country: assignment.bankAccount.country,
            accountType: assignment.bankAccount.accountType,
            routingNumber: assignment.bankAccount.routingNumber,
            swiftCode: assignment.bankAccount.swiftCode,
            iban: assignment.bankAccount.iban,
            sortCode: assignment.bankAccount.sortCode,
            bankCode: assignment.bankAccount.bankCode,
            branchCode: assignment.bankAccount.branchCode,
            branchName: assignment.bankAccount.branchName,
            bankAddress: assignment.bankAccount.bankAddress,
            beneficiaryAddress: assignment.bankAccount.beneficiaryAddress,
            intermediaryBankName: assignment.bankAccount.intermediaryBankName,
            intermediaryBankSwiftCode:
              assignment.bankAccount.intermediaryBankSwiftCode,
            intermediaryBankAccountNumber:
              assignment.bankAccount.intermediaryBankAccountNumber,
            instructions: assignment.bankAccount.instructions,
          },
          cryptoWallet: null,
        }
      : assignment?.paymentMethod === "CRYPTO" && assignment.cryptoWallet
        ? {
            paymentMethod: "CRYPTO",
            assignedAt: assignment.assignedAt.toISOString(),
            bankAccount: null,
            cryptoWallet: {
              displayName: assignment.cryptoWallet.displayName,
              coinName: assignment.cryptoWallet.coinName,
              coinSymbol: assignment.cryptoWallet.coinSymbol,
              network: assignment.cryptoWallet.network,
              walletAddress: assignment.cryptoWallet.walletAddress,
              qrCode: assignment.cryptoWallet.qrCodeFileAsset?.url
                ? {
                    url: assignment.cryptoWallet.qrCodeFileAsset.url,
                    name: assignment.cryptoWallet.qrCodeFileAsset.originalName,
                  }
                : null,
              instructions: assignment.cryptoWallet.instructions,
            },
          }
        : null;

  return {
    referenceCode: submission.referenceCode,
    status: submission.status,
    winningStatus: submission.winningStatus,
    submittedAt: submission.submittedAt.toISOString(),
    updatedAt: submission.updatedAt.toISOString(),
    reviewedAt: submission.reviewedAt?.toISOString() ?? null,
    winningConfirmedAt: submission.winningConfirmedAt?.toISOString() ?? null,

    paymentMethodAssignment,

    supportPayments: supportEnabled
      ? submission.supportPayments.map((payment) => ({
          id: payment.id,
          amount: payment.amount.toString(),
          currency: payment.currency,
          status: payment.status,
          submittedAt: payment.submittedAt.toISOString(),
          reviewedAt: payment.reviewedAt?.toISOString() ?? null,
        }))
      : [],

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
              bankAccounts: [],
              cryptoWallets: [],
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
      mode: instruction.mode,
      responseType: instruction.responseType,
      status: instruction.status,
      dueAt: instruction.dueAt?.toISOString() ?? null,
      issuedAt: instruction.issuedAt.toISOString(),
      settledAt: instruction.settledAt?.toISOString() ?? null,
      attachments: instruction.attachments.map((attachment) => ({
        id: attachment.id,
        url: attachment.fileAsset.url,
        name: attachment.fileAsset.originalName,
        mimeType: attachment.fileAsset.mimeType,
        size: attachment.fileAsset.size,
      })),
      responses: instruction.responses.map((response) => ({
        id: response.id,
        message: response.message,
        status: response.status,
        adminFeedback: response.adminFeedback,
        submittedAt: response.submittedAt.toISOString(),
        reviewedAt: response.reviewedAt?.toISOString() ?? null,
        attachments: response.attachments.map((attachment) => ({
          id: attachment.id,
          url: attachment.fileAsset.url,
          name: attachment.fileAsset.originalName,
          mimeType: attachment.fileAsset.mimeType,
          size: attachment.fileAsset.size,
        })),
      })),
    })),

    prizes: canShowPrizes
      ? submission.prizes.map((prize) => ({
          id: prize.id,
          name: prize.name,
          description: prize.description,
          type: prize.type,
          quantity: prize.quantity,
          assignedAt: prize.assignedAt.toISOString(),
          images: prize.images.map((image) => ({
            id: image.id,
            url: image.fileAsset.url,
            name: image.fileAsset.originalName,
            position: image.position,
          })),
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
