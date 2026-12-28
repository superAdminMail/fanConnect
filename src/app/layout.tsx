import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { Toaster } from "@/src/components/ui/sonner";
import UploadThingSSR from "@/src/components/providers/UploadThingSSR";
import PublicSiteChrome from "../components/layout/PublicSiteChrome";
import QueryProvider from "../providers/queryProvider";
import { getPublicSiteConfigurations } from "../lib/services/site-configurations/get-public-site-configurations";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export async function generateMetadata(): Promise<Metadata> {
  const siteConfig = await getPublicSiteConfigurations();

  return {
    title: siteConfig.seoTitle || siteConfig.siteName,
    description:
      siteConfig.seoDescription ||
      siteConfig.siteDescription ||
      "Discover exciting giveaways and track your registrations.",
  };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const siteConfig = await getPublicSiteConfigurations();
  return (
    <html
      lang={siteConfig.locale.replace("_", "-").split("-")[0]}
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <UploadThingSSR />
        <QueryProvider>
          <PublicSiteChrome
            siteName={siteConfig.siteName}
            logoUrl={siteConfig.siteLogo?.url ?? null}
          >
            {children}
            <Toaster />
          </PublicSiteChrome>
        </QueryProvider>
      </body>
    </html>
  );
}
