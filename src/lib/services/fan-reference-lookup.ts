import prisma from "@/src/lib/prisma";

export async function findFanSubmissionByReference(referenceCode: string) {
  return prisma.campaignSubmission.findUnique({
    where: {
      referenceCode: referenceCode.trim().toUpperCase(),
    },
    select: {
      id: true,
      referenceCode: true,
    },
  });
}
