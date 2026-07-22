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
import { renderParagraphs } from "@/lib/renderLines";
import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Misrepresentation in Canada | Immigration Help | ZF Canada",
  description:
    "Facing a misrepresentation issue in Canada? Get trusted legal guidance to protect your immigration status and explore your options.",
  alternates: { canonical: "/services/misrepresentation" },
  robots: { index: true, follow: true },
};

interface MisrepresentationContent {
  hero: { title: string };
  intro: { heading: string; subheading: string; body: string; listLabel: string; list: string[]; closing: string; ctaText: string; image: string };
  accused: { heading: string; body: string; image: string };
  challenge: { heading: string; intro: string; items: { title: string; body: string }[]; ctaText: string };
  trust: { heading: string; text: string; ctaHeading: string; ctaText: string };
  faq: { questions: string[] };
}

export default async function MisrepresentationPage() {
  const content = (await getPageContent("svc-misrepresentation")) as MisrepresentationContent;
  const { hero, intro, accused, challenge, trust, faq } = content;

  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", url: siteConfig.siteUrl },
        { name: "Services", url: `${siteConfig.siteUrl}/services` },
        { name: "Misrepresentation", url: `${siteConfig.siteUrl}/services/misrepresentation` },
      ]} />
      <div className="zfc-services-page zfc-misrepresentation-page">
      <ServicesPageHeader />
      <div className="zfc-about-hero-wrap">
        <ServiceDetailHero title={hero.title} image="/assets/zfc-passport-flight-banner.webp" breadcrumb={hero.title} parent={{ label: "Services", href: "/services" }} />
      </div>

      <main className="zfc-misrepresentation-intro" aria-labelledby="misrepresentation-intro-heading">
        <div className="zfc-misrepresentation-intro__inner">
          <h2 id="misrepresentation-intro-heading" className="zfc-misrepresentation-intro__heading zfc-heading-balanced">
            <ServiceHeadingText text={intro.heading} />
          </h2>

          <h3 className="zfc-misrepresentation-intro__subheading zfc-heading-balanced">
            <ServiceHeadingText text={intro.subheading} />
          </h3>

          <div className="zfc-misrepresentation-intro__grid">
            <div className="zfc-misrepresentation-intro__content">
              <p className="zfc-misrepresentation-intro__text">
                {intro.body}
              </p>

              <p className="zfc-misrepresentation-intro__text zfc-misrepresentation-intro__text--label">
                {intro.listLabel}
              </p>

              <ul className="zfc-misrepresentation-intro__list">
                {intro.list.map((example) => (
                  <li key={example}>{example}</li>
                ))}
              </ul>
            </div>

            <div className="zfc-misrepresentation-intro__media">
              <Image
                src={intro.image}
                alt="Applicants holding passports while discussing a Canadian immigration case"
                fill
                sizes="(max-width: 900px) calc(100vw - 40px), 34vw"
                className="zfc-misrepresentation-intro__image"
                priority={false}
              />
            </div>
          </div>

          <p className="zfc-misrepresentation-intro__closing">
            {intro.closing}
          </p>

          <Link href="/book-consultation" className="zfc-misrepresentation-intro__cta">
            <span>{intro.ctaText}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17 17 7" />
              <path d="M8 7h9v9" />
            </svg>
          </Link>
        </div>
      </main>

      <section className="zfc-misrepresentation-accused" aria-labelledby="misrepresentation-accused-heading">
        <div className="zfc-misrepresentation-accused__inner">
          <h2 id="misrepresentation-accused-heading" className="zfc-misrepresentation-accused__heading zfc-heading-balanced">
            <ServiceHeadingText text={accused.heading} />
          </h2>

          <div className="zfc-misrepresentation-accused__grid">
            <div className="zfc-misrepresentation-accused__media">
              <Image
                src={accused.image}
                alt="Immigration consultants discussing a case in an office"
                fill
                sizes="(max-width: 900px) calc(100vw - 40px), 42vw"
                className="zfc-misrepresentation-accused__image"
              />
            </div>

            <div className="zfc-misrepresentation-accused__content">
              {renderParagraphs(accused.body, "zfc-misrepresentation-accused__text")}
            </div>
          </div>
        </div>
      </section>

      <section className="zfc-misrepresentation-challenge" aria-labelledby="misrepresentation-challenge-heading">
        <div className="zfc-misrepresentation-challenge__inner">
          <h2 id="misrepresentation-challenge-heading" className="zfc-misrepresentation-challenge__heading zfc-heading-balanced">
            <ServiceHeadingText text={challenge.heading} />
          </h2>

          <p className="zfc-misrepresentation-challenge__intro">
            {challenge.intro}
          </p>

          <div className="zfc-misrepresentation-challenge__items">
            {challenge.items.map((option) => (
              <section key={option.title} className="zfc-misrepresentation-challenge__item">
                <h3 className="zfc-misrepresentation-challenge__subheading">{option.title}</h3>
                <p className="zfc-misrepresentation-challenge__text">{option.body}</p>
              </section>
            ))}
          </div>

          <Link href="/book-consultation" className="zfc-misrepresentation-challenge__cta">
            <span>{challenge.ctaText}</span>
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17 17 7" />
              <path d="M8 7h9v9" />
            </svg>
          </Link>
        </div>
      </section>

      <ServicesListSection
        className="zfc-svc-list--related"
        excludeSlug="misrepresentation"
        heading={(
          <>
            ZF Canada <strong>Immigration Consultants</strong> Offer Services Tailored to Your Needs
          </>
        )}
      />

      <section className="zfc-misrepresentation-trust" aria-labelledby="misrepresentation-trust-heading">
        <div className="zfc-misrepresentation-trust__inner">
          <div className="zfc-misrepresentation-trust__block">
            <h2 id="misrepresentation-trust-heading" className="zfc-misrepresentation-trust__heading zfc-heading-balanced">
              <ServiceHeadingText text={trust.heading} />
            </h2>
            <p className="zfc-misrepresentation-trust__text">
              {trust.text}
            </p>
          </div>

          <div className="zfc-misrepresentation-trust__block zfc-misrepresentation-trust__block--cta">
            <h2 className="zfc-misrepresentation-trust__heading zfc-heading-balanced">
              <ServiceHeadingText text={trust.ctaHeading} />
            </h2>
            <p className="zfc-misrepresentation-trust__text">
              {trust.ctaText}
            </p>
          </div>
        </div>
      </section>

      <MapSection />
      <ContactSection
        id="misrepresentation-journey-form"
        className="zfc-contact--journey zfc-contact--misrepresentation"
        heading={"Start Your Canada\nImmigration"}
        headingHighlight="Journey Today"
        showNda
        visual={{
          type: "image",
          src: "/assets/canada-passport-journey-cropped.webp",
          alt: "Canadian passport held in front of a Canadian flag",
        }}
        idPrefix="misrepresentation-journey"
      />
      <FAQSection questions={faq.questions} />

      <Footer />
    </div>
    </>
  );
}
