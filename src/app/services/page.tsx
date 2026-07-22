import type { Metadata } from "next";
import ServicesPageHeader from "@/components/services/ServicesPageHeader";
import ServicesHero from "@/components/services/ServicesHero";
import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import { siteConfig } from "@/config/site";
import ServicesListSection from "@/components/services/ServicesListSection";
import FAQSection from "@/components/home/FAQSection";
import Footer from "@/components/home/Footer";
import { getPageContent } from "@/lib/page-content-store";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Our Services – ZF Canada Immigration Consultants",
  description: "Explore ZF Canada immigration services including Refused Applications, Sponsorship, Refugee Claims, IRB Hearings, Permanent Residency, and more.",
  alternates: { canonical: "/services" },
  robots: { index: true, follow: true },
};

interface ServicesContent {
  hero: { title: string };
  intro: { heading: string; body: string };
}

export default async function ServicesPage() {
  const cms = (await getPageContent("services")) as Partial<ServicesContent>;
  const heroTitle = cms.hero?.title ?? "Our Services";
  const introHeading = cms.intro?.heading;
  const introBody = cms.intro?.body;

  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", url: siteConfig.siteUrl },
        { name: "Our Services", url: `${siteConfig.siteUrl}/services` },
      ]} />
      <div className="zfc-services-page zfc-services-index-page">
      <ServicesPageHeader />
      <div className="zfc-about-hero-wrap">
        <ServicesHero title={heroTitle} />
      </div>
      <ServicesListSection heading={introHeading} introBody={introBody} />
      <FAQSection />
      <Footer />
    </div>
    </>
  );
}
