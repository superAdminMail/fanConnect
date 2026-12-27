import { redirect } from "next/navigation";
import { routes } from "@/src/routes";
import { getCurrentUser } from "@/src/lib/session/getCurrentUser";

export default async function AccountDashboardPage() {
  const currentUser = await getCurrentUser();

  switch (currentUser?.role) {
    case "ADMIN":
      redirect(routes.admin.dashboard);

    case "MODERATOR":
      redirect(routes.moderator.dashboard);

    default:
      redirect(routes.home);
  }
}
