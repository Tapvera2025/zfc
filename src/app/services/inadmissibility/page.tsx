import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ServicesPageHeader from "@/components/services/ServicesPageHeader";
import ServiceDetailHero from "@/components/services/ServiceDetailHero";
import ServicesListSection from "@/components/services/ServicesListSection";
import MapSection from "@/components/home/MapSection";
import ContactSection from "@/components/home/ContactSection";
import FAQSection from "@/components/home/FAQSection";
import Footer from "@/components/home/Footer";
import ServiceHeadingText from "@/components/common/ServiceHeadingText";
import { getPageContent } from "@/lib/page-content-store";
import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Inadmissibility - Immigration Made Easy | ZF Canada",
  description:
    "Professional Inadmissibility Consultation in Canada. Overcome immigration issues with expert legal support and solutions.",
  alternates: { canonical: "/services/inadmissibility" },
  robots: { index: true, follow: true },
};

interface InadmissibilityContent {
  hero: { title: string };
  intro: { heading: string; body: string; image: string };
  admissibility: { heading: string; body: string; listLabel: string; items: { title: string; body: string }[]; closing: string; ctaText: string; image: string };
  reasons: { heading: string; intro: string; items: { title: string; body: string }[]; closing: string; image: string; ctaHeading: string; ctaText: string };
  faq: { questions: string[] };
}

export default async function InadmissibilityPage() {
  const content = (await getPageContent("svc-inadmissibility")) as InadmissibilityContent;
  const { hero, intro, admissibility, reasons, faq } = content;

  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", url: siteConfig.siteUrl },
        { name: "Services", url: `${siteConfig.siteUrl}/services` },
        { name: "Inadmissibility", url: `${siteConfig.siteUrl}/services/inadmissibility` },
      ]} />
      <div className="zfc-services-page zfc-inadmissibility-page">
      <ServicesPageHeader />
      <div className="zfc-about-hero-wrap">
        <ServiceDetailHero title={hero.title} image="/assets/zfc-passport-flight-banner.webp" breadcrumb={hero.title} parent={{ label: "Services", href: "/services" }} />
      </div>

      <main className="zfc-inadmissibility-intro" aria-labelledby="inadmissibility-intro-heading">
        <div className="zfc-inadmissibility-intro__inner">
          <h2 id="inadmissibility-intro-heading" className="zfc-inadmissibility-intro__heading zfc-heading-balanced">
            <ServiceHeadingText text={intro.heading} />
          </h2>

          <div className="zfc-inadmissibility-intro__copy">
            {intro.body.split("\n\n").map((paragraph) => (
              <p key={paragraph} className="zfc-inadmissibility-intro__body">
                {paragraph}
              </p>
            ))}
          </div>

          <div className="zfc-inadmissibility-intro__image-wrap">
            <Image
              src={intro.image}
              alt="Immigration consultant and client reviewing admissibility documents in Canada"
              width={1774}
              height={887}
              sizes="(max-width: 900px) calc(100vw - 40px), 82vw"
              className="zfc-inadmissibility-intro__image"
              priority={false}
            />
          </div>
        </div>
      </main>

      <section className="zfc-inadmissibility-admissibility" aria-labelledby="inadmissibility-admissibility-heading">
        <div className="zfc-inadmissibility-admissibility__inner">
          <h2 id="inadmissibility-admissibility-heading" className="zfc-inadmissibility-admissibility__heading zfc-heading-balanced">
            <ServiceHeadingText text={admissibility.heading} />
          </h2>

          <div className="zfc-inadmissibility-admissibility__grid">
            <div className="zfc-inadmissibility-admissibility__content">
              <p className="zfc-inadmissibility-admissibility__text">
                {admissibility.body}
              </p>

              <p className="zfc-inadmissibility-admissibility__text zfc-inadmissibility-admissibility__text--label">
                {admissibility.listLabel}
              </p>

              <ul className="zfc-inadmissibility-admissibility__list">
                {admissibility.items.map((service) => (
                  <li key={service.title}>
                    <strong>{service.title}</strong> - {service.body}
                  </li>
                ))}
              </ul>

              <p className="zfc-inadmissibility-admissibility__closing">
                {admissibility.closing}
              </p>

              <Link href="/free-assessment" className="zfc-inadmissibility-admissibility__cta">
                <span>{admissibility.ctaText}</span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 17 17 7" />
                  <path d="M8 7h9v9" />
                </svg>
              </Link>
            </div>

            <div className="zfc-inadmissibility-admissibility__media">
              <Image
                src={admissibility.image}
                alt="Immigration consultants reviewing admissibility cases in an office"
                width={501}
                height={540}
                sizes="(max-width: 900px) calc(100vw - 40px), 38vw"
                className="zfc-inadmissibility-admissibility__image"
              />
            </div>
          </div>
        </div>
      </section>

      <ServicesListSection
        className="zfc-svc-list--related"
        excludeSlug="inadmissibility"
        heading={(
          <>
            ZF Canada <strong>Immigration Consultants</strong> Offer Services Tailored to Your Needs
          </>
        )}
      />

      <section className="zfc-inadmissibility-reasons" aria-labelledby="inadmissibility-reasons-heading">
        <div className="zfc-inadmissibility-reasons__inner">
          <h2 id="inadmissibility-reasons-heading" className="zfc-inadmissibility-reasons__heading zfc-heading-balanced">
            <ServiceHeadingText text={reasons.heading} />
          </h2>

          <div className="zfc-inadmissibility-reasons__grid">
            <div className="zfc-inadmissibility-reasons__content">
              <p className="zfc-inadmissibility-reasons__text">
                {reasons.intro}
              </p>

              <ul className="zfc-inadmissibility-reasons__list">
                {reasons.items.map((reason) => (
                  <li key={reason.title}>
                    <strong className="zfc-inadmissibility-reasons__reason-title">{reason.title}</strong>
                    <span className="zfc-inadmissibility-reasons__reason-text">{reason.body}</span>
                  </li>
                ))}
              </ul>

              <p className="zfc-inadmissibility-reasons__text zfc-inadmissibility-reasons__text--closing">
                {reasons.closing}
              </p>
            </div>

            <div className="zfc-inadmissibility-reasons__media">
              <Image
                src={reasons.image}
                alt="Canadian passport held in front of a Canadian flag"
                width={928}
                height={1360}
                sizes="(max-width: 900px) calc(100vw - 40px), 34vw"
                className="zfc-inadmissibility-reasons__image"
              />
            </div>
          </div>

          <div className="zfc-inadmissibility-reasons__cta-block">
            <h2 className="zfc-inadmissibility-reasons__cta-heading zfc-heading-balanced">
              <ServiceHeadingText text={reasons.ctaHeading} />
            </h2>

            <p className="zfc-inadmissibility-reasons__cta-text">
              {reasons.ctaText}
            </p>

            <Link href="/free-assessment" className="zfc-inadmissibility-reasons__cta">
              <span>Get Expert Immigration Advice</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 17 17 7" />
                <path d="M8 7h9v9" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      <MapSection />
      <ContactSection
        id="inadmissibility-journey-form"
        className="zfc-contact--journey zfc-contact--inadmissibility"
        heading={"Start Your Canada\nImmigration"}
        headingHighlight="Journey Today"
        showNda
        visual={{
          type: "image",
          src: "/assets/canada-passport-journey-cropped.webp",
          alt: "Canadian passport held in front of a Canadian flag",
        }}
        idPrefix="inadmissibility-journey"
      />
      <FAQSection questions={faq.questions} />

      <Footer />
    </div>
    </>
  );
}
