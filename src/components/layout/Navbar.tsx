"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useMutation } from "@tanstack/react-query";
import { Menu, Search, LogOut, ChevronRight } from "lucide-react";
import { useEffect, useState } from "react";

import { PUBLIC_NAV_LINKS } from "../constants/navigation";
import { signOut, useSession } from "@/src/lib/auth-client";

import { Button } from "@/src/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../ui/sheet";
import { Separator } from "../ui/separator";

type NavbarProps = {
  siteName?: string;
  logoUrl?: string | null;
  darkBackgroundLogoUrl?: string | null;
  transparent?: boolean;
};

export default function Navbar({
  siteName = "",
  logoUrl,
  darkBackgroundLogoUrl,
  transparent = true,
}: NavbarProps) {
  const pathname = usePathname();
  const router = useRouter();

  const [hash, setHash] = useState("");

  const isHomePage = pathname === "/";
  const navTextColor = isHomePage ? "text-[#E8E3D7]" : "text-[#1D2D50]";

  useEffect(() => {
    const updateHash = () => setHash(window.location.hash);

    updateHash();

    window.addEventListener("hashchange", updateHash);

    return () => window.removeEventListener("hashchange", updateHash);
  }, []);

  const { data: session, isPending } = useSession();

  const isAuthenticated = Boolean(session);
  const displayName = siteName.trim() || "Home";

  const signOutMutation = useMutation({
    mutationFn: async () => {
      const result = await signOut();

      if (result.error) {
        throw new Error(result.error.message || "Unable to sign out.");
      }
    },
    onSuccess: () => {
      router.replace("/");
      router.refresh();
    },
  });

  const isSigningOut = signOutMutation.isPending;

  const isActive = (href: string) => {
    if (href.includes("#")) {
      const [path, section] = href.split("#");

      return pathname === (path || "/") && hash === `#${section}`;
    }

    if (href === "/") return pathname === "/";

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const handleSignOut = () => {
    signOutMutation.mutate();
  };

  const headerClassName = transparent
    ? "absolute inset-x-0 top-0 z-50 w-full bg-transparent"
    : "sticky top-0 z-50 w-full border-b border-[#C8C0B0] bg-[#E8E3D7]/95 backdrop-blur supports-[backdrop-filter]:bg-[#E8E3D7]/85";

  const navLinkClassName = (active: boolean) =>
    `relative px-3 py-2 text-3xl font-bold ${navTextColor} transition-all duration-300 hover:opacity-60 ${
      active ? "opacity-100" : "opacity-100"
    }`;

  const Logo = ({ mobile = false }: { mobile?: boolean }) => {
    const selectedLogoUrl = mobile ? darkBackgroundLogoUrl || logoUrl : logoUrl;

    if (selectedLogoUrl) {
      return (
        <img
          src={selectedLogoUrl}
          alt={`${displayName} logo`}
          draggable={false}
          className={
            mobile
              ? "block h-9 max-h-9 w-auto max-w-[190px] object-contain"
              : "block h-9 max-h-9 w-auto max-w-[150px] object-contain min-[480px]:h-10 min-[480px]:max-h-10 min-[480px]:max-w-[180px] sm:h-11 sm:max-h-11 sm:max-w-[210px] lg:h-12 lg:max-h-12 lg:max-w-[230px] xl:max-w-[260px]"
          }
        />
      );
    }

    return (
      <>
        <span
          className={`flex shrink-0 items-center justify-center rounded-lg bg-[#25251F] text-[#E8E3D7] ${
            mobile ? "size-9" : "size-9 sm:size-10"
          }`}
        >
          <span className="font-bold">
            {displayName.charAt(0).toUpperCase()}
          </span>
        </span>

        <span
          className={`truncate font-bold tracking-tight text-[#25251F] ${
            mobile ? "text-base" : "text-base sm:text-lg"
          }`}
        >
          {displayName}
        </span>
      </>
    );
  };

  return (
    <header className={headerClassName}>
      <div className="mx-auto flex h-16 w-full max-w-[1600px] items-center justify-between gap-3 px-4 sm:h-[76px] sm:px-6 lg:h-20 lg:px-8">
        <Link
          href="/"
          aria-label={`${displayName} home`}
          className="flex min-w-0 max-w-[65%] shrink items-center gap-2.5"
        >
          <Logo />
        </Link>

        <div className="hidden shrink-0 items-center gap-5 xl:flex 2xl:gap-8">
          <nav className="flex items-center gap-1">
            {PUBLIC_NAV_LINKS.map((link) => {
              const active = isActive(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? "location" : undefined}
                  className={navLinkClassName(active)}
                >
                  {link.name}
                </Link>
              );
            })}
          </nav>

          <Link
            href="/track"
            className="inline-flex h-10 items-center justify-center rounded-md bg-[#E8E3D7] px-4 py-2 text-sm font-bold text-[#25251F] transition-colors hover:bg-[#DCD5C6]"
          >
            <Search className="mr-2 h-4 w-4" />
            Check My Status
          </Link>

          {!isPending && isAuthenticated && (
            <Button
              variant="outline"
              className="border-[#817968] bg-[#E8E3D7] font-semibold text-[#25251F] hover:bg-[#DCD5C6]"
              onClick={handleSignOut}
              disabled={isSigningOut}
            >
              <LogOut className="mr-2 h-4 w-4" />
              {isSigningOut ? "Logging out..." : "Logout"}
            </Button>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-2 xl:hidden">
          <Sheet>
            <SheetTrigger
              className="inline-flex size-10 items-center justify-center rounded-md border border-[#817968] bg-[#E8E3D7]/80 transition-colors hover:bg-[#DCD5C6]"
              aria-label="Open navigation menu"
            >
              <Menu className="size-5 text-[#25251F]" />
            </SheetTrigger>

            <SheetContent
              side="right"
              className="flex w-[300px] flex-col border-l border-[#C8C0B0] bg-[#F5F2EB] sm:w-[360px]"
            >
              <SheetHeader className="text-left">
                <SheetTitle className="flex min-h-10 items-center gap-2 text-[#25251F]">
                  <Logo mobile />
                </SheetTitle>
              </SheetHeader>

              <Separator className="my-2 bg-[#C8C0B0]" />

              <nav className="flex flex-1 flex-col gap-1 px-2">
                <p className="mb-2 px-3 text-xs font-bold uppercase tracking-wider text-[#706B60]">
                  Navigation
                </p>

                {PUBLIC_NAV_LINKS.map((link) => {
                  const active = isActive(link.href);

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      aria-current={active ? "page" : undefined}
                      className={`flex h-11 items-center justify-between rounded-md px-3 text-sm font-semibold transition-colors ${
                        active
                          ? "bg-[#DCD5C6] text-[#25251F]"
                          : "text-[#25251F] hover:bg-[#DCD5C6]/70"
                      }`}
                    >
                      {link.name}
                      <ChevronRight className="size-4 opacity-50" />
                    </Link>
                  );
                })}

                <Separator className="my-3 bg-[#C8C0B0]" />

                <Link
                  href="/track"
                  className="inline-flex h-11 items-center justify-start rounded-md bg-[#25251F] px-4 text-sm font-bold text-[#E8E3D7] transition-colors hover:bg-[#3A3932]"
                >
                  <Search className="mr-2 size-4" />
                  Check My Status
                </Link>
              </nav>

              {!isPending && isAuthenticated && (
                <div className="px-4">
                  <Separator className="bg-[#C8C0B0]" />

                  <Button
                    variant="outline"
                    className="h-11 w-full justify-start border-[#C8C0B0] bg-[#E8E3D7] font-semibold text-[#25251F] hover:bg-[#DCD5C6]"
                    onClick={handleSignOut}
                    disabled={isSigningOut}
                  >
                    <LogOut className="mr-2 size-4" />
                    {isSigningOut ? "Logging out..." : "Logout"}
                  </Button>
                </div>
              )}

              <p className="pt-3 text-center text-xs font-medium text-[#706B60]">
                {displayName}
              </p>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
