"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

import Navbar from "../../layout/Navbar";
import Footer from "../../layout/Footer";

type PublicSiteChromeProps = {
  children: ReactNode;
  siteName: string;
  logoUrl: string | null;
  darkBackgroundLogoUrl: string | null;
};

export default function PublicSiteChrome({
  children,
  siteName,
  logoUrl,
  darkBackgroundLogoUrl,
}: PublicSiteChromeProps) {
  const pathname = usePathname();

  const isAccountRoute =
    pathname === "/account/dashboard" ||
    pathname.startsWith("/account/dashboard/");

  if (isAccountRoute) {
    return <>{children}</>;
  }

  const isHomepage = pathname === "/";

  const selectedLogoUrl = isHomepage
    ? logoUrl || darkBackgroundLogoUrl
    : darkBackgroundLogoUrl || logoUrl;

  return (
    <div className="relative isolate flex min-h-screen flex-col">
      <Navbar
        siteName={siteName}
        logoUrl={selectedLogoUrl}
        darkBackgroundLogoUrl={darkBackgroundLogoUrl}
        transparent
      />

      <div className="flex flex-1 flex-col">{children}</div>

      <Footer />
    </div>
  );
}
