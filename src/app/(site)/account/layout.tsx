import type { ReactNode } from "react";
import { Suspense } from "react";

import { requireAuthenticatedUser } from "@/src/lib/auth/require-authenticated-user";
import AccountLayout from "@/src/components/account/AccountLayout";
import DashboardLoading from "@/src/components/account/DashboardLoading";

export const instant = false;

async function AuthenticatedAccount({ children }: { children: ReactNode }) {
  const currentUser = await requireAuthenticatedUser();

  return <AccountLayout role={currentUser.role}>{children}</AccountLayout>;
}

export default function AccountRootLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <Suspense fallback={<DashboardLoading />}>
      <AuthenticatedAccount>{children}</AuthenticatedAccount>
    </Suspense>
  );
}
