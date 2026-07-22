import type { Metadata } from "next";
import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import { siteConfig } from "@/config/site";
import "./privacy-policy.css";
import "../services/services.css";
import "../(home)/home.css";

export const metadata: Metadata = {
  title: "Privacy Policy - ZF Canada Immigration Consultants",
  description:
    "Read the ZF Canada privacy policy, including how personal data is collected, used, shared, retained, and protected.",
  alternates: { canonical: "/privacy-policy" },
  robots: { index: true, follow: true },
};

export default function PrivacyPolicyLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", url: siteConfig.siteUrl },
        { name: "Privacy Policy", url: `${siteConfig.siteUrl}/privacy-policy` },
      ]} />
      {children}
    </>
  );
}
