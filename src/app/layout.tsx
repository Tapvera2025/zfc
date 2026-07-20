import type { Metadata, Viewport } from "next";
import { Advent_Pro, Poppins } from "next/font/google";
import Script from "next/script";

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
  // Plain string, not a { template } object, on purpose: every page sets its
  // own full title, and a template would silently append `${siteConfig.name}`
  // ("ZFC") to all of them. This only shows on a route that sets no title.
  title: "ZF Canada",
  description: siteConfig.description,
  verification: {
    google: "Ks5cQVV8yKpslUIAVnPiukwMKnHGY0q3O8b1e5ijNIE",
  },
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

        {/* Google tag (gtag.js) */}
        <Script src="https://www.googletagmanager.com/gtag/js?id=G-H8WCD5DPP9" strategy="afterInteractive" />
        <Script id="google-analytics" strategy="afterInteractive">
          {`
            window.dataLayer = window.dataLayer || [];
            function gtag(){dataLayer.push(arguments);}
            gtag('js', new Date());
            gtag('config', 'G-H8WCD5DPP9');
          `}
        </Script>
      </body>
    </html>
  );
}
