import type { ReactNode } from "react";

import { UserRole } from "@/src/generated/prisma/enums";
import { requireRole } from "@/src/lib/auth/require-role";
import { routes } from "@/src/routes";

export default async function ModeratorDashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireRole({
    roles: [UserRole.MODERATOR],
    redirectTo: routes.home,
    roleRedirects: {
      [UserRole.ADMIN]: routes.admin.dashboard,
    },
  });

  return children;
}
