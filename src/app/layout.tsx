import type { Metadata } from "next";
import { Jost, Geist_Mono } from "next/font/google";
import "./globals.css";

import { Toaster } from "@/src/components/ui/sonner";
import UploadThingSSR from "@/src/components/providers/UploadThingSSR";
import PublicSiteChrome from "../components/public/home/PublicSiteChrome";
import QueryProvider from "../providers/queryProvider";
import { getPublicSiteConfigurations } from "../lib/services/site-configurations/get-public-site-configurations";

const jost = Jost({
  variable: "--font-jost",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const geistMono = Geist_Mono({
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
      className={`${jost.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-screen flex-col">
        <UploadThingSSR />
        <QueryProvider>
          <PublicSiteChrome
            siteName={siteConfig.siteName}
            logoUrl={siteConfig.siteLogo?.url ?? null}
            darkBackgroundLogoUrl={
              siteConfig.siteLogoDarkBackground?.url ?? null
            }
          >
            {children}
            <Toaster />
          </PublicSiteChrome>
        </QueryProvider>
      </body>
    </html>
  );
}
