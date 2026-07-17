import type { Metadata, Viewport } from "next";
import { Advent_Pro, Poppins } from "next/font/google";

import { siteConfig } from "@/config/site";

import "./globals.css";

const adventPro = Advent_Pro({
  subsets: ["latin"],
  weight: ["400", "600", "700", "800"],
  variable: "--font-advent-pro",
  display: "swap",
});

const poppins = Poppins({
  subsets: ["latin"],
  weight: ["300", "600", "700"],
  variable: "--font-poppins",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.siteUrl),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  // TEMP: sitewide noindex,nofollow while the site is still being finished.
  // Any page/layout below that doesn't set its own `robots` field inherits
  // this. Remove once ready to go live and be indexed.
  robots: {
    index: false,
    follow: false,
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${adventPro.variable} ${poppins.variable}`}
    >
      <body suppressHydrationWarning>
        {children}
      </body>
    </html>
  );
}
