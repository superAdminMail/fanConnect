import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { Toaster } from "@/src/components/ui/sonner";
import Navbar from "@/src/components/layout/Navbar";
import Footer from "@/src/components/layout/Footer";
import UploadThingSSR from "@/src/components/providers/UploadThingSSR";
import PublicSiteChrome from "../components/layout/PublicSiteChrome";
import QueryProvider from "../providers/queryProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "FanConnect",
  description: "Discover exciting giveaways and track your registrations.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="flex min-h-full flex-col">
        <UploadThingSSR />
        <QueryProvider>
          <PublicSiteChrome>
            {children}
            <Toaster />
          </PublicSiteChrome>
        </QueryProvider>
      </body>
    </html>
  );
}
