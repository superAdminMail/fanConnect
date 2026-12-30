import prisma from "@/src/lib/prisma";
import { UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import type {
  AdminProgressDTO,
  AdminProgressSubmissionDTO,
} from "@/src/lib/types/dto/admin-progress.dto";

export async function getAdminProgress(): Promise<AdminProgressDTO> {
  await requireRole({ roles: [UserRole.ADMIN] });

  const [submissions, managers] = await Promise.all([
    prisma.campaignSubmission.findMany({
      where: {
        status: "APPROVED",
      },
      orderBy: {
        submittedAt: "desc",
      },
      select: {
        id: true,
        referenceCode: true,
        submittedAt: true,
        campaign: {
          select: {
            id: true,
            title: true,
            type: true,
            stages: {
              where: {
                isActive: true,
              },
              orderBy: {
                position: "asc",
              },
              select: {
                id: true,
                title: true,
                description: true,
                position: true,
                isRequired: true,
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
          },
        },
        stageProgress: {
          select: {
            id: true,
            campaignStageId: true,
            status: true,
            startedAt: true,
            completedAt: true,
            adminNotes: true,
            assignedTo: {
              select: {
                id: true,
                name: true,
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
            position: true,
            issuedAt: true,
            settledAt: true,
          },
        },
      },
    }),
    prisma.user.findMany({
      where: {
        role: {
          in: ["ADMIN", "MODERATOR"],
        },
      },
      orderBy: {
        name: "asc",
      },
      select: {
        id: true,
        name: true,
      },
    }),
  ]);

  const mappedSubmissions: AdminProgressSubmissionDTO[] = submissions.map(
    (submission) => ({
      id: submission.id,
      referenceCode: submission.referenceCode,
      submittedAt: submission.submittedAt.toISOString(),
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
      stages: submission.campaign.stages.map((campaignStage) => {
        const progress = submission.stageProgress.find(
          (stage) => stage.campaignStageId === campaignStage.id,
        );

        return {
          id: progress?.id ?? null,
          campaignStageId: campaignStage.id,
          title: campaignStage.title,
          description: campaignStage.description,
          position: campaignStage.position,
          isRequired: campaignStage.isRequired,
          status: progress?.status ?? "NOT_STARTED",
          assignedTo: progress?.assignedTo
            ? {
                id: progress.assignedTo.id,
                name: progress.assignedTo.name,
              }
            : null,
          startedAt: progress?.startedAt?.toISOString() ?? null,
          completedAt: progress?.completedAt?.toISOString() ?? null,
          adminNotes: progress?.adminNotes ?? null,
        };
      }),
      instructions: submission.instructions.map((instruction) => ({
        id: instruction.id,
        title: instruction.title,
        description: instruction.description,
        details: instruction.details,
        status: instruction.status ?? "PENDING",
        position: instruction.position,
        issuedAt: instruction.issuedAt.toISOString(),
        settledAt: instruction.settledAt?.toISOString() ?? null,
      })),
    }),
  );

  const allStages = mappedSubmissions.flatMap(
    (submission) => submission.stages,
  );

  return {
    stats: {
      total: allStages.length,
      notStarted: allStages.filter((stage) => stage.status === "NOT_STARTED")
        .length,
      inProgress: allStages.filter((stage) => stage.status === "IN_PROGRESS")
        .length,
      processing: allStages.filter((stage) => stage.status === "PROCESSING")
        .length,
      completed: allStages.filter((stage) => stage.status === "COMPLETED")
        .length,
      blocked: allStages.filter((stage) => stage.status === "BLOCKED").length,
    },
    managers: managers.map((manager) => ({
      id: manager.id,
      name: manager.name,
    })),
    submissions: mappedSubmissions,
  };
}
