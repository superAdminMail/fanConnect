"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

import Navbar from "./Navbar";
import Footer from "./Footer";

type PublicSiteChromeProps = {
  children: ReactNode;
  siteName: string;
  logoUrl: string | null;
};

export default function PublicSiteChrome({
  children,
  siteName,
  logoUrl,
}: PublicSiteChromeProps) {
  const pathname = usePathname();

  const isAccountRoute =
    pathname === "/account/dashboard" ||
    pathname.startsWith("/account/dashboard/");

  if (isAccountRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar siteName={siteName} logoUrl={logoUrl} />
      {children}
      <Footer />
    </>
  );
}
