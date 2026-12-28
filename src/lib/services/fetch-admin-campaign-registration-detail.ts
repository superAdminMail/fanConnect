import prisma from "@/src/lib/prisma";
import { UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import type { AdminCampaignRegistrationDetailDTO } from "@/src/lib/types/dto/admin-campaign-registration-detail.dto";

export async function getAdminCampaignRegistrationDetail(
  campaignId: string,
  registrationId: string,
): Promise<AdminCampaignRegistrationDetailDTO | null> {
  await requireRole({ roles: [UserRole.ADMIN] });

  const submission = await prisma.campaignSubmission.findFirst({
    where: {
      id: registrationId,
      campaignId,
    },
    select: {
      id: true,
      referenceCode: true,
      status: true,
      winningStatus: true,
      submittedAt: true,
      updatedAt: true,
      reviewedAt: true,
      winningConfirmedAt: true,
      adminNotes: true,
      formResponses: true,

      campaign: {
        select: {
          id: true,
          title: true,
          type: true,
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

      deliveryAddressLine1: true,
      deliveryAddressLine2: true,
      deliveryCity: true,
      deliveryState: true,
      deliveryPostalCode: true,
      deliveryCountry: true,

      reviewedBy: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },

      statusHistory: {
        orderBy: {
          createdAt: "desc",
        },
        select: {
          id: true,
          previousStatus: true,
          newStatus: true,
          note: true,
          createdAt: true,
          changedBy: {
            select: {
              name: true,
              email: true,
            },
          },
        },
      },

      instructions: {
        orderBy: [{ position: "asc" }, { issuedAt: "asc" }],
        select: {
          id: true,
          title: true,
          description: true,
          details: true,
          mode: true,
          responseType: true,
          status: true,
          dueAt: true,
          position: true,
          issuedAt: true,
          settledAt: true,

          createdBy: {
            select: {
              name: true,
            },
          },

          updatedBy: {
            select: {
              name: true,
            },
          },

          attachments: {
            orderBy: {
              position: "asc",
            },
            select: {
              id: true,
              fileAssetId: true,
              fileAsset: {
                select: {
                  fileName: true,
                  originalName: true,
                  mimeType: true,
                  url: true,
                },
              },
            },
          },

          responses: {
            orderBy: {
              submittedAt: "desc",
            },
            select: {
              id: true,
              message: true,
              status: true,
              adminFeedback: true,
              submittedAt: true,
              reviewedAt: true,

              reviewedBy: {
                select: {
                  name: true,
                },
              },

              attachments: {
                orderBy: {
                  createdAt: "asc",
                },
                select: {
                  id: true,
                  fileAssetId: true,
                  fileAsset: {
                    select: {
                      fileName: true,
                      originalName: true,
                      mimeType: true,
                      url: true,
                    },
                  },
                },
              },
            },
          },
        },
      },

      stageProgress: {
        orderBy: {
          campaignStage: {
            position: "asc",
          },
        },
        select: {
          id: true,
          campaignStageId: true,
          status: true,
          startedAt: true,
          completedAt: true,
          adminNotes: true,
          assignedTo: {
            select: {
              name: true,
            },
          },
          campaignStage: {
            select: {
              title: true,
              description: true,
              position: true,
              isRequired: true,
            },
          },
          activities: {
            orderBy: {
              createdAt: "desc",
            },
            select: {
              id: true,
              action: true,
              previousStatus: true,
              newStatus: true,
              note: true,
              metadata: true,
              createdAt: true,
              user: {
                select: {
                  name: true,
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
          specifications: true,
          assignedAt: true,
          assignedBy: {
            select: {
              name: true,
            },
          },
          images: {
            orderBy: {
              position: "asc",
            },
            select: {
              id: true,
              position: true,
              fileAsset: {
                select: {
                  id: true,
                  fileName: true,
                  originalName: true,
                  url: true,
                  mimeType: true,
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
      },

      supportPayments: {
        orderBy: {
          submittedAt: "desc",
        },
        select: {
          id: true,
          paymentMethod: true,
          amount: true,
          currency: true,
          paymentReference: true,
          fanNote: true,
          status: true,
          submittedAt: true,
          reviewedAt: true,
          adminNote: true,
          reviewedBy: {
            select: {
              name: true,
            },
          },
          proofFileAsset: {
            select: {
              fileName: true,
              originalName: true,
              mimeType: true,
              url: true,
            },
          },
          bankAccount: {
            select: {
              displayName: true,
              bankName: true,
              accountName: true,
              accountNumber: true,
            },
          },
          cryptoWallet: {
            select: {
              displayName: true,
              coinName: true,
              coinSymbol: true,
              network: true,
              walletAddress: true,
            },
          },
        },
      },

      files: {
        orderBy: {
          createdAt: "desc",
        },
        select: {
          id: true,
          purpose: true,
          createdAt: true,
          file: {
            select: {
              fileName: true,
              originalName: true,
              mimeType: true,
              url: true,
            },
          },
        },
      },
    },
  });

  if (!submission) {
    return null;
  }

  return {
    id: submission.id,
    referenceCode: submission.referenceCode,
    status: submission.status,
    winningStatus: submission.winningStatus,
    submittedAt: submission.submittedAt.toISOString(),
    updatedAt: submission.updatedAt.toISOString(),
    reviewedAt: submission.reviewedAt?.toISOString() ?? null,
    winningConfirmedAt: submission.winningConfirmedAt?.toISOString() ?? null,
    adminNotes: submission.adminNotes,
    formResponses: submission.formResponses
      ? JSON.stringify(submission.formResponses)
      : null,

    campaign: {
      id: submission.campaign.id,
      title: submission.campaign.title,
      type: submission.campaign.type,
      eventDetails: submission.campaign.campaignEventDetails
        ? {
            tourName: submission.campaign.campaignEventDetails.tourName,
            venue: submission.campaign.campaignEventDetails.venue,
            city: submission.campaign.campaignEventDetails.city,
            state: submission.campaign.campaignEventDetails.state,
            country: submission.campaign.campaignEventDetails.country,
            eventStartsAt:
              submission.campaign.campaignEventDetails.eventStartsAt?.toISOString() ??
              null,
            eventEndsAt:
              submission.campaign.campaignEventDetails.eventEndsAt?.toISOString() ??
              null,
            timezone: submission.campaign.campaignEventDetails.timezone,
            supportEnabled:
              submission.campaign.campaignEventDetails.supportEnabled,
            supportDescription:
              submission.campaign.campaignEventDetails.supportDescription,
            suggestedAmount:
              submission.campaign.campaignEventDetails.suggestedAmount?.toString() ??
              null,
            supportCurrency:
              submission.campaign.campaignEventDetails.supportCurrency,
          }
        : null,
    },

    fan: {
      id: submission.fan.id,
      firstName: submission.fan.firstName,
      lastName: submission.fan.lastName,
      email: submission.fan.email,
      phone: submission.fan.phone,
      address: {
        line1: submission.fan.addressLine1,
        line2: submission.fan.addressLine2,
        city: submission.fan.city,
        state: submission.fan.state,
        postalCode: submission.fan.postalCode,
        country: submission.fan.country,
      },
    },

    deliveryAddress: {
      line1: submission.deliveryAddressLine1,
      line2: submission.deliveryAddressLine2,
      city: submission.deliveryCity,
      state: submission.deliveryState,
      postalCode: submission.deliveryPostalCode,
      country: submission.deliveryCountry,
    },

    reviewedBy: submission.reviewedBy,

    statusHistory: submission.statusHistory.map((history) => ({
      id: history.id,
      previousStatus: history.previousStatus,
      newStatus: history.newStatus,
      note: history.note,
      createdAt: history.createdAt.toISOString(),
      changedBy: history.changedBy,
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
      position: instruction.position,
      issuedAt: instruction.issuedAt.toISOString(),
      settledAt: instruction.settledAt?.toISOString() ?? null,

      createdBy: instruction.createdBy?.name ?? null,
      updatedBy: instruction.updatedBy?.name ?? null,

      attachments: instruction.attachments.map((attachment) => ({
        id: attachment.id,
        fileAssetId: attachment.fileAssetId,
        fileName: attachment.fileAsset.fileName,
        originalName: attachment.fileAsset.originalName,
        mimeType: attachment.fileAsset.mimeType,
        url: attachment.fileAsset.url,
      })),

      responses: instruction.responses.map((response) => ({
        id: response.id,
        message: response.message,
        status: response.status,
        adminFeedback: response.adminFeedback,
        submittedAt: response.submittedAt.toISOString(),
        reviewedAt: response.reviewedAt?.toISOString() ?? null,
        reviewedBy: response.reviewedBy?.name ?? null,

        attachments: response.attachments.map((attachment) => ({
          id: attachment.id,
          fileAssetId: attachment.fileAssetId,
          fileName: attachment.fileAsset.fileName,
          originalName: attachment.fileAsset.originalName,
          mimeType: attachment.fileAsset.mimeType,
          url: attachment.fileAsset.url,
        })),
      })),
    })),

    stages: submission.stageProgress.map((stage) => ({
      id: stage.id,
      campaignStageId: stage.campaignStageId,
      title: stage.campaignStage.title,
      description: stage.campaignStage.description,
      position: stage.campaignStage.position,
      isRequired: stage.campaignStage.isRequired,
      status: stage.status,
      assignedTo: stage.assignedTo?.name ?? null,
      startedAt: stage.startedAt?.toISOString() ?? null,
      completedAt: stage.completedAt?.toISOString() ?? null,
      adminNotes: stage.adminNotes,
      activities: stage.activities.map((activity) => ({
        id: activity.id,
        action: activity.action,
        previousStatus: activity.previousStatus,
        newStatus: activity.newStatus,
        note: activity.note,
        metadata: activity.metadata ? JSON.stringify(activity.metadata) : null,
        createdAt: activity.createdAt.toISOString(),
        user: activity.user?.name ?? null,
      })),
    })),

    prizes: submission.prizes.map((prize) => ({
      id: prize.id,
      name: prize.name,
      description: prize.description,
      type: prize.type,
      quantity: prize.quantity,
      specifications: prize.specifications
        ? JSON.stringify(prize.specifications)
        : null,
      images: prize.images.map((image) => ({
        id: image.id,
        fileAssetId: image.fileAsset.id,
        fileName: image.fileAsset.fileName,
        originalName: image.fileAsset.originalName,
        url: image.fileAsset.url,
        mimeType: image.fileAsset.mimeType,
        position: image.position,
      })),
      assignedAt: prize.assignedAt.toISOString(),
      assignedBy: prize.assignedBy?.name ?? null,
      fulfillment: prize.fulfillment
        ? {
            id: prize.fulfillment.id,
            type: prize.fulfillment.type,
            status: prize.fulfillment.status,
            description: prize.fulfillment.description,
            completedAt: prize.fulfillment.completedAt?.toISOString() ?? null,
            delivery: prize.fulfillment.delivery
              ? {
                  id: prize.fulfillment.delivery.id,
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
                  proofOfDelivery: prize.fulfillment.delivery.proofOfDelivery,
                  deliveryNotes: prize.fulfillment.delivery.deliveryNotes,
                  updates: prize.fulfillment.delivery.updates.map((update) => ({
                    id: update.id,
                    status: update.status,
                    title: update.title,
                    description: update.description,
                    location: update.location,
                    createdAt: update.createdAt.toISOString(),
                    createdBy: update.createdBy?.name ?? null,
                  })),
                }
              : null,
          }
        : null,
    })),

    supportPayments: submission.supportPayments.map((payment) => ({
      id: payment.id,
      paymentMethod: payment.paymentMethod,
      amount: payment.amount.toString(),
      currency: payment.currency,
      paymentReference: payment.paymentReference,
      fanNote: payment.fanNote,
      status: payment.status,
      submittedAt: payment.submittedAt.toISOString(),
      reviewedAt: payment.reviewedAt?.toISOString() ?? null,
      adminNote: payment.adminNote,
      reviewedBy: payment.reviewedBy?.name ?? null,
      proof: payment.proofFileAsset,
      bankAccount: payment.bankAccount,
      cryptoWallet: payment.cryptoWallet,
    })),

    files: submission.files.map((file) => ({
      id: file.id,
      purpose: file.purpose,
      createdAt: file.createdAt.toISOString(),
      file: file.file,
    })),
  };
}
