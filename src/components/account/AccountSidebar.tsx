"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronDown, ChevronUp, X } from "lucide-react";

import { cn } from "@/src/lib/utils";
import type { AccountRole } from "@/src/lib/types/account";
import {
  getBestDashboardMenuMatch,
  getDashboardMenu,
} from "../constants/navigation";

type AccountSidebarProps = {
  role: AccountRole;
};

export default function AccountSidebar({ role }: AccountSidebarProps) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);

  const menu = getDashboardMenu(role);
  const activeMatch = getBestDashboardMenuMatch(pathname, role);

  const navigation = (
    <nav className="space-y-6 p-3">
      {menu.map((section) => (
        <div key={section.title} className="space-y-2">
          <p className="px-3 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            {section.title}
          </p>

          <div className="space-y-1">
            {section.links.map((link) => {
              const Icon = link.icon;
              const isActive = activeMatch?.link.href === link.href;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon className="size-4 shrink-0" />
                  <span>{link.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </nav>
  );

  return (
    <>
      <div className="border-b bg-background px-4 py-2 md:hidden">
        <button
          type="button"
          onClick={() => setIsOpen((current) => !current)}
          aria-expanded={isOpen}
          aria-controls="account-mobile-navigation"
          className="flex w-full items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors hover:bg-muted"
        >
          <span>Dashboard navigation</span>
          {isOpen ? (
            <ChevronUp className="size-4" />
          ) : (
            <ChevronDown className="size-4" />
          )}
        </button>
      </div>

      <aside
        id="account-mobile-navigation"
        className={cn(
          "fixed inset-0 z-50 md:sticky md:top-16 md:z-auto md:block md:h-[calc(100vh-4rem)] md:w-64 md:shrink-0 md:overflow-y-auto md:border-r md:bg-background",
          isOpen ? "block" : "hidden",
        )}
      >
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setIsOpen(false)}
          className="absolute inset-0 bg-black/40 md:hidden"
        />

        <div className="relative z-10 flex h-full w-[min(18rem,85vw)] flex-col overflow-y-auto border-r bg-background md:w-full md:border-r-0">
          <div className="flex items-center justify-between border-b px-5 py-5">
            <div>
              <h2 className="text-lg font-semibold">Dashboard</h2>
              <p className="text-xs text-muted-foreground">
                Manage your account and activities
              </p>
            </div>

            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close navigation"
              className="flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted hover:text-foreground md:hidden"
            >
              <X className="size-5" />
            </button>
          </div>

          {navigation}
        </div>
      </aside>
    </>
  );
}
