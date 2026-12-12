import type { Metadata, Viewport } from "next";
import { Outfit } from "next/font/google";
import { MotionConfig } from "motion/react";
import { Toaster } from "sonner";
import { InstallBanner } from "@/components/InstallBanner";
import { LangHtmlSync } from "@/components/LangHtmlSync";
import { OfflineBanner } from "@/components/OfflineBanner";
import "./globals.css";

const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  title: "Family Travel Co-Pilot",
  description:
    "One calm card at a time: the family trip that keeps track of itself.",
  applicationName: "Family Travel Co-Pilot",
  appleWebApp: { capable: true, statusBarStyle: "default", title: "Co-Pilot" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#F7F6F2",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" className={outfit.variable}>
      <body>
        <MotionConfig reducedMotion="user">{children}</MotionConfig>
        <LangHtmlSync />
        <OfflineBanner />
        <InstallBanner />
        <Toaster
          position="top-center"
          offset={72}
          duration={5000}
          closeButton
          richColors
        />
      </body>
    </html>
  );
}
