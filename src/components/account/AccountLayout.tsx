import type { ReactNode } from "react";
import type { AccountRole } from "@/src/lib/types/account";
import AccountNavbar from "./AccountNavbar";
import AccountSidebar from "./AccountSidebar";

type AccountLayoutProps = {
  children: ReactNode;
  role: AccountRole;
};

export default function AccountLayout({ children, role }: AccountLayoutProps) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-muted/30">
      <AccountNavbar role={role} />

      <div className="flex min-h-0 flex-1 flex-col md:flex-row">
        <AccountSidebar role={role} />

        <main className="min-w-0 flex-1">
          <div className="mx-auto w-full max-w-7xl p-4 sm:p-6 lg:p-8">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
