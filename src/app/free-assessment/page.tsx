import Image from "next/image";
import Link from "next/link";
import ServicesPageHeader from "@/components/services/ServicesPageHeader";
import FAQSection from "@/components/home/FAQSection";
import Footer from "@/components/home/Footer";
import MixedHeadingText from "@/components/common/MixedHeadingText";
import FreeAssessmentForm from "./FreeAssessmentForm";
import { getPageContent } from "@/lib/page-content-store";

export const dynamic = "force-dynamic";

interface FreeAssessmentContent {
  hero: { title: string };
  intro: { heading: string; body: string };
  submitButtonText: string;
}

const DEFAULTS: FreeAssessmentContent = {
  hero: { title: "Free Assessment" },
  intro: {
    heading: "Start Your Free Immigration Assessment",
    body: "Fill out the form below and one of our Regulated Canadian Immigration Consultants will review your information and contact you within 1–2 business days.",
  },
  submitButtonText: "Submit Assessment",
};

export default async function FreeAssessmentPage() {
  const cms = (await getPageContent("free-assessment")) as Partial<FreeAssessmentContent>;
  const heroTitle = cms.hero?.title ?? DEFAULTS.hero.title;
  const introHeading = cms.intro?.heading ?? DEFAULTS.intro.heading;
  const introBody = cms.intro?.body ?? DEFAULTS.intro.body;
  const submitButtonText = cms.submitButtonText ?? DEFAULTS.submitButtonText;

  return (
    <div className="zfc-assessment-page">
      <ServicesPageHeader activePage="Free Assessment" />

      {/* ── Hero ── */}
      <div className="zfc-about-hero-wrap">
        <section className="zfc-about-hero" aria-label="Free Assessment hero">
          <div className="zfc-about-hero__bg" aria-hidden="true">
            <Image
              src="/assets/zfc-passport-flight-banner.webp"
              alt=""
              fill
              sizes="100vw"
              className="object-cover object-center"
              priority
            />
          </div>
          <div className="zfc-about-hero__content">
            <h1 className="zfc-about-hero__title zfc-heading-balanced">
              <MixedHeadingText text={heroTitle} boldPhrases={["Assessment"]} />
            </h1>
            <nav className="zfc-about-hero__breadcrumb" aria-label="Breadcrumb">
              <Link href="/" className="zfc-about-hero__breadcrumb-link">Home</Link>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
              <span className="zfc-about-hero__breadcrumb-current">{heroTitle}</span>
            </nav>
          </div>
        </section>
      </div>

      {/* ── Form section ── */}
      <FreeAssessmentForm
        introHeading={introHeading}
        introBody={introBody}
        submitButtonText={submitButtonText}
      />

      <FAQSection />
      <Footer />
    </div>
  );
}
