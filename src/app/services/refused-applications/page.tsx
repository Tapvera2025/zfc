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
  title: "Refused & Denied Applications Canada | Reapply Now | ZF Canada",
  description:
    "Visa refused in Canada? ZF Canada provides professional guidance for refused applications, reconsideration, appeals, and stronger reapplications.",
  alternates: { canonical: "/services/refused-applications" },
  robots: { index: true, follow: true },
};

interface RefusedApplicationsContent {
  hero: { title: string };
  main: { heading: string; subheading: string; body: string; ctaText: string; image: string };
  reasons: { heading: string; intro: string; items: { title: string; body: string }[]; closing: string };
  approach: { heading: string; body: string; image: string };
  faq: { questions: string[] };
}

export default async function RefusedApplicationsPage() {
  const content = (await getPageContent("svc-refused-applications")) as RefusedApplicationsContent;
  const { hero, main, reasons, approach, faq } = content;

  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", url: siteConfig.siteUrl },
        { name: "Services", url: `${siteConfig.siteUrl}/services` },
        { name: "Refused Applications", url: `${siteConfig.siteUrl}/services/refused-applications` },
      ]} />
      <div className="zfc-services-page zfc-refused-page">
      <ServicesPageHeader />
      <div className="zfc-about-hero-wrap">
        <ServiceDetailHero title={hero.title} image="/assets/zfc-passport-flight-banner.webp" breadcrumb={hero.title} parent={{ label: "Services", href: "/services" }} />
      </div>

      <main className="zfc-refused-main" aria-labelledby="refused-applications-heading">
        <div className="zfc-refused-main__inner">
          <h2 id="refused-applications-heading" className="zfc-refused-main__heading zfc-heading-balanced">
            <ServiceHeadingText text={main.heading} />
          </h2>

          <h3 className="zfc-refused-main__subheading zfc-heading-balanced">
            <ServiceHeadingText text={main.subheading} />
          </h3>

          <div className="zfc-refused-main__copy">
            {main.body.split("\n\n").map((paragraph) => (
              <p key={paragraph} className="zfc-refused-main__body">
                {paragraph}
              </p>
            ))}
          </div>

          <Link href="/free-assessment" className="zfc-refused-main__cta">
            <span>{main.ctaText}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17 17 7" />
              <path d="M8 7h9v9" />
            </svg>
          </Link>

          <div className="zfc-refused-main__image-wrap">
            <Image
              src={main.image}
              alt="Hands passing passports and immigration documents across a desk"
              fill
              sizes="(max-width: 900px) calc(100vw - 40px), 86vw"
              className="zfc-refused-main__image"
            />
          </div>

          <section className="zfc-refused-reasons" aria-labelledby="refused-reasons-heading">
            <h2 id="refused-reasons-heading" className="zfc-refused-reasons__heading zfc-heading-balanced">
              <ServiceHeadingText text={reasons.heading} />
            </h2>

            {reasons.intro.split("\n\n").map((paragraph) => (
              <p key={paragraph} className="zfc-refused-reasons__body">
                {paragraph}
              </p>
            ))}

            <ul className="zfc-refused-reasons__list">
              {reasons.items.map((reason) => (
                <li key={reason.title} className="zfc-refused-reasons__item">
                  <strong>{reason.title}</strong>
                  <span>{reason.body}</span>
                </li>
              ))}
            </ul>

            <p className="zfc-refused-reasons__body zfc-refused-reasons__body--closing">
              {reasons.closing}
            </p>
          </section>
        </div>
      </main>

      <ServicesListSection
        className="zfc-svc-list--related"
        excludeSlug="refused-applications"
        heading={(
          <>
            ZF Canada <strong>Immigration Consultants</strong> Offer Services Tailored to Your Needs
          </>
        )}
      />

      <section className="zfc-refused-approach" aria-labelledby="refused-approach-heading">
        <div className="zfc-refused-approach__inner">
          <h2 id="refused-approach-heading" className="zfc-refused-approach__heading zfc-heading-balanced">
            <ServiceHeadingText text={approach.heading} />
          </h2>

          <div className="zfc-refused-approach__layout">
            <div className="zfc-refused-approach__image-frame">
              <Image
                src={approach.image}
                alt="Canadian flag raised above a crowd with city buildings in the background"
                width={1008}
                height={1561}
                sizes="(max-width: 900px) 100vw, 42vw"
                className="zfc-refused-approach__image"
              />
            </div>

            <div className="zfc-refused-approach__copy">
              {approach.body.split("\n\n").map((paragraph) => (
                <p key={paragraph} className="zfc-refused-approach__body">
                  {paragraph}
                </p>
              ))}
            </div>
          </div>
        </div>
      </section>

      <MapSection />
      <ContactSection
        id="refused-journey-form"
        className="zfc-contact--journey zfc-contact--refused"
        heading={"Start Your Canada\nImmigration"}
        headingHighlight="Journey Today"
        showNda
        visual={{
          type: "image",
          src: "/assets/canada-passport-journey-cropped.webp",
          alt: "Canadian passport held in front of a Canadian flag",
        }}
        idPrefix="refused-journey"
      />

      <FAQSection questions={faq.questions} />

      <Footer />
    </div>
    </>
  );
}
