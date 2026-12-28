import prisma from "@/src/lib/prisma";
import { UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import type {
  AdminFanDTO,
  AdminFansDTO,
} from "@/src/lib/types/dto/admin-fans.dto";

export async function getAdminFans(): Promise<AdminFansDTO> {
  await requireRole({ roles: [UserRole.ADMIN] });

  const [fans, total, withEmail, withPhone, registrations] = await Promise.all([
    prisma.fan.findMany({
      orderBy: [
        { createdAt: "desc" },
        { lastName: "asc" },
        { firstName: "asc" },
      ],
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        phone: true,
        city: true,
        state: true,
        country: true,
        createdAt: true,
        _count: {
          select: {
            submissions: true,
          },
        },
      },
    }),
    prisma.fan.count(),
    prisma.fan.count({
      where: { email: { not: null } },
    }),
    prisma.fan.count({
      where: { phone: { not: null } },
    }),
    prisma.campaignSubmission.count(),
  ]);

  const mappedFans: AdminFanDTO[] = fans.map((fan) => ({
    id: fan.id,
    firstName: fan.firstName,
    lastName: fan.lastName,
    email: fan.email,
    phone: fan.phone,
    location: {
      city: fan.city,
      state: fan.state,
      country: fan.country,
    },
    campaignCount: fan._count.submissions,
    createdAt: fan.createdAt.toISOString(),
  }));

  return {
    stats: {
      total,
      withEmail,
      withPhone,
      totalRegistrations: registrations,
    },
    fans: mappedFans,
  };
}
