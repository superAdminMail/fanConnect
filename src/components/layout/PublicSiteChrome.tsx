"use client";

import type { ReactNode } from "react";
import { usePathname } from "next/navigation";

import Navbar from "./Navbar";
import Footer from "./Footer";

type PublicSiteChromeProps = {
  children: ReactNode;
};

export default function PublicSiteChrome({ children }: PublicSiteChromeProps) {
  const pathname = usePathname();

  const isAccountRoute =
    pathname === "/account/dashboard" ||
    pathname.startsWith("/account/dashboard/");

  if (isAccountRoute) {
    return <>{children}</>;
  }

  return (
    <>
      <Navbar />
      {children}
      <Footer />
    </>
  );
}
