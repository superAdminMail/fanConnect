import { redirect } from "next/navigation";

import { UserRole } from "@/src/generated/prisma/enums";
import { userHasRole } from "./user-role";
import { requireAuthenticatedUser } from "./require-authenticated-user";
import { DEFAULT_LOGIN_REDIRECT } from "@/src/routes";

type RequireRoleOptions = {
  roles: readonly UserRole[];
  redirectTo?: string;
  roleRedirects?: Partial<Record<UserRole, string>>;
};

export async function requireRole({
  roles,
  redirectTo = DEFAULT_LOGIN_REDIRECT,
  roleRedirects,
}: RequireRoleOptions) {
  const user = await requireAuthenticatedUser();

  if (!userHasRole(user, roles)) {
    redirect(roleRedirects?.[user.role] ?? redirectTo);
  }

  return user;
}
