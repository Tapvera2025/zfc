export const dynamic = "force-dynamic";

import Image from "next/image";
import Link from "next/link";
import ServicesPageHeader from "@/components/services/ServicesPageHeader";
import FAQSection from "@/components/home/FAQSection";
import Footer from "@/components/home/Footer";
import MixedHeadingText from "@/components/common/MixedHeadingText";
import BookingWizard from "./BookingWizard";
import { getPageContent } from "@/lib/page-content-store";

interface BookConsultationContent {
  hero: { title: string };
}

export default async function BookConsultationPage() {
  const content = (await getPageContent("book-consultation")) as BookConsultationContent;

  return (
    <div className="zfc-booking-page">
      <ServicesPageHeader activePage="Book Consultation" />

      {/* ── Hero ── */}
      <div className="zfc-about-hero-wrap">
        <section className="zfc-about-hero" aria-label="Book a consultation hero">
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
              <MixedHeadingText text={content.hero.title} boldPhrases={["Consultation"]} />
            </h1>
            <nav className="zfc-about-hero__breadcrumb" aria-label="Breadcrumb">
              <Link href="/" className="zfc-about-hero__breadcrumb-link">Home</Link>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6"/>
              </svg>
              <span className="zfc-about-hero__breadcrumb-current">{content.hero.title}</span>
            </nav>
          </div>
        </section>
      </div>

      <BookingWizard />

      <FAQSection />
      <Footer />
    </div>
  );
}
