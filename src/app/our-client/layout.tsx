import type { Metadata } from "next";
import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import { siteConfig } from "@/config/site";
import "./our-client.css";
import "../services/services.css";
import "../(home)/home.css";

export const metadata: Metadata = {
  title: "Our Client – ZF Canada Immigration Consultants",
  description:
    "ZF Canada serves all types of prospective immigrants to Canada including skilled workers, students, refugees, entrepreneurs and businesses.",
  alternates: { canonical: "/our-client" },
  robots: { index: true, follow: true },
};

export default function OurClientLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", url: siteConfig.siteUrl },
        { name: "Our Client", url: `${siteConfig.siteUrl}/our-client` },
      ]} />
      {children}
    </>
  );
}
