import prisma from "@/src/lib/prisma";
import { UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import type {
  AdminSubmissionDTO,
  AdminSubmissionsDTO,
} from "@/src/lib/types/dto/admin-submissions.dto";

export async function getAdminSubmissions(): Promise<AdminSubmissionsDTO> {
  await requireRole({ roles: [UserRole.ADMIN] });

  const submissions = await prisma.campaignSubmission.findMany({
    orderBy: {
      submittedAt: "desc",
    },
    select: {
      id: true,
      referenceCode: true,
      submittedAt: true,
      status: true,
      winningStatus: true,
      campaign: {
        select: {
          id: true,
          title: true,
          type: true,
        },
      },
      fan: {
        select: {
          id: true,
          firstName: true,
          lastName: true,
          email: true,
          phone: true,
        },
      },
      prizes: {
        orderBy: {
          assignedAt: "asc",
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
                  id: true,
                  url: true,
                  originalName: true,
                },
              },
            },
          },
        },
      },
      paymentMethodAssignment: {
        select: {
          paymentMethod: true,
          assignedAt: true,
          bankAccount: {
            select: {
              displayName: true,
            },
          },
          cryptoWallet: {
            select: {
              displayName: true,
            },
          },
        },
      },
      supportPayments: {
        orderBy: {
          submittedAt: "desc",
        },
        take: 1,
        select: {
          status: true,
          amount: true,
          currency: true,
          submittedAt: true,
        },
      },
    },
  });

  const mappedSubmissions: AdminSubmissionDTO[] = submissions.map(
    (submission) => {
      const latestPayment = submission.supportPayments[0];
      const assignment = submission.paymentMethodAssignment;

      return {
        id: submission.id,
        referenceCode: submission.referenceCode,
        submittedAt: submission.submittedAt.toISOString(),
        status: submission.status,
        winningStatus: submission.winningStatus,
        campaign: {
          id: submission.campaign.id,
          title: submission.campaign.title,
          type: submission.campaign.type,
        },
        fan: {
          id: submission.fan.id,
          firstName: submission.fan.firstName,
          lastName: submission.fan.lastName,
          email: submission.fan.email,
          phone: submission.fan.phone,
        },
        prizes: submission.prizes.map((prize) => ({
          id: prize.id,
          name: prize.name,
          description: prize.description,
          type: prize.type,
          quantity: prize.quantity,
          images: prize.images.map((image) => ({
            id: image.id,
            fileAssetId: image.fileAsset.id,
            url: image.fileAsset.url,
            name: image.fileAsset.originalName,
            position: image.position,
          })),
          assignedAt: prize.assignedAt.toISOString(),
        })),
        paymentMethodAssignment: assignment
          ? {
              paymentMethod: assignment.paymentMethod,
              destinationName:
                assignment.bankAccount?.displayName ??
                assignment.cryptoWallet?.displayName ??
                "Payment destination",
              assignedAt: assignment.assignedAt.toISOString(),
            }
          : null,
        supportPayment: latestPayment
          ? {
              status: latestPayment.status,
              amount: latestPayment.amount.toString(),
              currency: latestPayment.currency,
              submittedAt: latestPayment.submittedAt.toISOString(),
            }
          : null,
      };
    },
  );

  return {
    stats: {
      total: mappedSubmissions.length,
      pending: mappedSubmissions.filter(
        (submission) => submission.status === "PENDING",
      ).length,
      underReview: mappedSubmissions.filter(
        (submission) => submission.status === "UNDER_REVIEW",
      ).length,
      approved: mappedSubmissions.filter(
        (submission) => submission.status === "APPROVED",
      ).length,
      rejected: mappedSubmissions.filter(
        (submission) => submission.status === "REJECTED",
      ).length,
      winners: mappedSubmissions.filter(
        (submission) => submission.winningStatus === "WON",
      ).length,
      supportPaymentsPending: mappedSubmissions.filter(
        (submission) => submission.supportPayment?.status === "PENDING",
      ).length,
      supportPaymentsApproved: mappedSubmissions.filter(
        (submission) => submission.supportPayment?.status === "APPROVED",
      ).length,
      supportPaymentsRejected: mappedSubmissions.filter(
        (submission) => submission.supportPayment?.status === "REJECTED",
      ).length,
    },
    submissions: mappedSubmissions,
  };
}
