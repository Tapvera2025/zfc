import type { Metadata } from "next";
import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import { siteConfig } from "@/config/site";
import "./about.css";

export const metadata: Metadata = {
  title: "About Us | ZF Canada",
  description:
    "Learn about ZF Canada’s licensed immigration consultants, trusted guidance, and professional services for visas, permits, permanent residence, and appeals.",
  alternates: { canonical: "/about" },
  robots: { index: true, follow: true },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", url: siteConfig.siteUrl },
        { name: "About Us", url: `${siteConfig.siteUrl}/about` },
      ]} />
      {children}
    </>
  );
}
