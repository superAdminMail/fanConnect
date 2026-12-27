import type { ReactNode } from "react";

import { requireRole } from "@/src/lib/auth/require-role";
import { routes } from "@/src/routes";
import { UserRole } from "@/src/generated/prisma/enums";

export default async function AdminDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireRole({
    roles: [UserRole.ADMIN],
    redirectTo: routes.home,
    roleRedirects: {
      [UserRole.MODERATOR]: routes.moderator.dashboard,
    },
  });

  return children;
}
