import { UserRole } from "@/src/generated/prisma/enums";
import { getCurrentUser } from "@/src/lib/session/getCurrentUser";

type RoleBearingUser = {
  role: UserRole;
};

export function userHasRole(
  user: RoleBearingUser,
  roles: readonly UserRole[],
): boolean {
  return roles.includes(user.role);
}

export async function getCurrentUserWithRole(roles: readonly UserRole[]) {
  const user = await getCurrentUser();

  return user && userHasRole(user, roles) ? user : null;
}

export async function isCurrentUserInRole(
  roles: readonly UserRole[],
): Promise<boolean> {
  return (await getCurrentUserWithRole(roles)) !== null;
}
