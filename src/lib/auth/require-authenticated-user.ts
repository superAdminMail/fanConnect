import { redirect } from "next/navigation";

import { getCurrentUser } from "@/src/lib/session/getCurrentUser";
import { routes } from "@/src/routes";

export async function requireAuthenticatedUser() {
  const user = await getCurrentUser();

  if (!user) {
    redirect(routes.auth.login);
  }

  return user;
}
