"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import {
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  UserRound,
  X,
} from "lucide-react";

import { signOut, useSession } from "@/src/lib/auth-client";
import type { AccountRole } from "@/src/lib/types/account";
import { routes } from "@/src/routes";

type AccountNavbarProps = {
  role: AccountRole;
  onMenuToggle?: () => void;
};

export default function AccountNavbar({ role }: AccountNavbarProps) {
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const user = session?.user;
  const isAdmin = role === "ADMIN";

  const signOutMutation = useMutation({
    mutationFn: async () => {
      const result = await signOut();

      if (result.error) {
        throw new Error(result.error.message || "Unable to sign out.");
      }
    },
    onSuccess: () => {
      setIsMenuOpen(false);
      router.replace(routes.home);
      router.refresh();
    },
  });

  const isSigningOut = signOutMutation.isPending;

  function handleSignOut() {
    signOutMutation.mutate();
  }

  return (
    <header className="sticky top-0 z-40 border-b bg-background">
      <div className="flex min-h-16 items-center justify-between gap-3 px-3 sm:px-5 lg:px-8">
        <div className="flex min-w-0 items-center gap-2 sm:gap-3">
          <div className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ShieldCheck className="size-5" />
          </div>

          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">Account Workspace</p>
            <p className="text-xs text-muted-foreground">
              {isAdmin ? "Administrator" : "Moderator"}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-2 sm:gap-3">
          <div className="hidden min-w-0 text-right md:block">
            <p className="max-w-48 truncate text-sm font-medium">
              {user?.name || "Account"}
            </p>
            <p className="max-w-48 truncate text-xs text-muted-foreground">
              {user?.email || ""}
            </p>
          </div>

          <Link
            href="/account/dashboard/profile"
            aria-label="Profile"
            className="flex size-9 items-center justify-center rounded-lg border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <UserRound className="size-4" />
          </Link>

          <Link
            href="/account/dashboard/settings"
            aria-label="Settings"
            className="flex size-9 items-center justify-center rounded-lg border text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
          >
            <Settings className="size-4" />
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={isPending || isSigningOut}
            className="hidden h-9 items-center justify-center gap-2 rounded-lg border px-3 text-sm font-medium text-muted-foreground transition-colors hover:bg-destructive/10 hover:text-destructive disabled:cursor-not-allowed disabled:opacity-50 sm:inline-flex"
          >
            <LogOut className="size-4" />
            <span>{isSigningOut ? "Signing out..." : "Logout"}</span>
          </button>

          <button
            type="button"
            onClick={() => setIsMenuOpen((current) => !current)}
            aria-label={isMenuOpen ? "Close account menu" : "Open account menu"}
            aria-expanded={isMenuOpen}
            className="flex size-9 items-center justify-center rounded-lg border text-muted-foreground hover:bg-muted sm:hidden"
          >
            {isMenuOpen ? (
              <X className="size-4" />
            ) : (
              <Menu className="size-4" />
            )}
          </button>
        </div>
      </div>

      {isMenuOpen && (
        <div className="space-y-3 border-t bg-background p-4 sm:hidden">
          <div className="border-b pb-3">
            <p className="truncate text-sm font-medium">
              {user?.name || "Account"}
            </p>
            <p className="truncate text-xs text-muted-foreground">
              {user?.email || ""}
            </p>
          </div>

          <Link
            href="/account/dashboard/profile"
            onClick={() => setIsMenuOpen(false)}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
          >
            <UserRound className="size-4" />
            Profile
          </Link>

          <Link
            href="/account/dashboard/settings"
            onClick={() => setIsMenuOpen(false)}
            className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-muted"
          >
            <Settings className="size-4" />
            Settings
          </Link>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={isPending || isSigningOut}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-destructive hover:bg-destructive/10 disabled:opacity-50"
          >
            <LogOut className="size-4" />
            {isSigningOut ? "Signing out..." : "Logout"}
          </button>
        </div>
      )}
    </header>
  );
}
