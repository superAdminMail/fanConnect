import prisma from "@/src/lib/prisma";
import { UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import type {
  AdminCampaignRegistrationDTO,
  AdminCampaignRegistrationsDTO,
  AdminCampaignRegistrationStatsDTO,
} from "@/src/lib/types/dto/admin-campaign-registrations.dto";

export async function getAdminCampaignRegistrations(
  campaignId: string,
): Promise<AdminCampaignRegistrationsDTO | null> {
  await requireRole({ roles: [UserRole.ADMIN] });

  const campaign = await prisma.campaign.findUnique({
    where: { id: campaignId },
    select: {
      id: true,
      title: true,
      type: true,
      submissions: {
        orderBy: {
          submittedAt: "desc",
        },
        select: {
          id: true,
          referenceCode: true,
          submittedAt: true,
          status: true,
          winningStatus: true,
          fan: {
            select: {
              id: true,
              firstName: true,
              lastName: true,
              email: true,
              phone: true,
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
      },
    },
  });

  if (!campaign) return null;

  const registrations: AdminCampaignRegistrationDTO[] =
    campaign.submissions.map((submission) => {
      const latestPayment = submission.supportPayments[0];

      return {
        id: submission.id,
        referenceCode: submission.referenceCode,
        submittedAt: submission.submittedAt.toISOString(),
        status: submission.status,
        winningStatus: submission.winningStatus,
        fan: submission.fan,
        supportPayment: latestPayment
          ? {
              status: latestPayment.status,
              amount: latestPayment.amount.toString(),
              currency: latestPayment.currency,
              submittedAt: latestPayment.submittedAt.toISOString(),
            }
          : null,
      };
    });

  const stats: AdminCampaignRegistrationStatsDTO = {
    total: registrations.length,
    pending: registrations.filter(
      (registration) => registration.status === "PENDING",
    ).length,
    underReview: registrations.filter(
      (registration) => registration.status === "UNDER_REVIEW",
    ).length,
    approved: registrations.filter(
      (registration) => registration.status === "APPROVED",
    ).length,
    rejected: registrations.filter(
      (registration) => registration.status === "REJECTED",
    ).length,
    winners: registrations.filter(
      (registration) => registration.winningStatus === "WON",
    ).length,
    supportPaymentsPending: registrations.filter(
      (registration) => registration.supportPayment?.status === "PENDING",
    ).length,
    supportPaymentsApproved: registrations.filter(
      (registration) => registration.supportPayment?.status === "APPROVED",
    ).length,
    supportPaymentsRejected: registrations.filter(
      (registration) => registration.supportPayment?.status === "REJECTED",
    ).length,
  };

  return {
    campaign: {
      id: campaign.id,
      title: campaign.title,
      type: campaign.type,
    },
    stats,
    registrations,
  };
}
