import type { Metadata } from "next";
import Image from "next/image";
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
  title: "Humanitarian and Compassionate (H&C) Applications Canada",
  description:
    "Get professional help with Humanitarian and Compassionate applications in Canada. ZF Canada supports strong, well-prepared H&C submissions.",
  alternates: { canonical: "/services/humanitarian-compassionate" },
  robots: { index: true, follow: true },
};

interface HumanitarianContent {
  hero: { title: string };
  intro: { heading: string; subheading: string; body: string; listLabel: string; items: { title: string; body: string }[]; closing: string; image: string };
  eligibility: { heading: string; body: string; eligibleLabel: string; eligible: string[]; ineligibleLabel: string; ineligible: string[]; closing: string };
  common: { heading: string; image: string; intro: string; items: { title: string; body: string }[]; closing: string };
  strengthen: {
    heading: string; intro: string; circumstances: string[]; image: string;
    evidenceHeading: string; evidenceIntro: string; evidence: string[]; evidenceClosing: string;
    processingHeading: string; processingBody: string;
  };
  faq: { questions: string[] };
}

export default async function HumanitarianCompassionatePage() {
  const content = (await getPageContent("svc-humanitarian-compassionate")) as HumanitarianContent;
  const { hero, intro, eligibility, common, strengthen, faq } = content;

  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", url: siteConfig.siteUrl },
        { name: "Services", url: `${siteConfig.siteUrl}/services` },
        { name: "Humanitarian & Compassionate", url: `${siteConfig.siteUrl}/services/humanitarian-compassionate` },
      ]} />
      <div className="zfc-services-page zfc-humanitarian-page">
      <ServicesPageHeader />
      <div className="zfc-about-hero-wrap">
        <ServiceDetailHero title={hero.title} image="/assets/zfc-passport-flight-banner.webp" breadcrumb={hero.title} parent={{ label: "Services", href: "/services" }} />
      </div>

      <main className="zfc-hc-intro" aria-labelledby="humanitarian-intro-heading">
        <div className="zfc-hc-intro__inner">
          <h2 id="humanitarian-intro-heading" className="zfc-hc-intro__heading zfc-heading-balanced">
            <ServiceHeadingText text={intro.heading} />
          </h2>

          <h3 className="zfc-hc-intro__subheading zfc-heading-balanced">
            <ServiceHeadingText text={intro.subheading} />
          </h3>

          <p className="zfc-hc-intro__body">
            {intro.body}
          </p>

          <p className="zfc-hc-intro__body">
            {intro.listLabel}
          </p>

          <ul className="zfc-hc-intro__list">
            {intro.items.map((point) => (
              <li key={point.title} className="zfc-hc-intro__item">
                <strong>{point.title}</strong>
                <span>{point.body}</span>
              </li>
            ))}
          </ul>

          <p className="zfc-hc-intro__body zfc-hc-intro__body--closing">
            {intro.closing}
          </p>
        </div>
      </main>

      <section className="zfc-hc-feature-image" aria-label="Humanitarian and compassionate application support">
        <div className="zfc-hc-feature-image__inner">
          <Image
            src={intro.image}
            alt="Students reviewing a Humanitarian and Compassionate application with an advisor"
            width={1770}
            height={888}
            className="zfc-hc-feature-image__photo"
            priority={false}
          />
        </div>
      </section>

      <section className="zfc-hc-eligibility" aria-labelledby="humanitarian-eligibility-heading">
        <div className="zfc-hc-eligibility__inner">
          <h2 id="humanitarian-eligibility-heading" className="zfc-hc-eligibility__heading zfc-heading-balanced">
            <ServiceHeadingText text={eligibility.heading} />
          </h2>

          <p className="zfc-hc-eligibility__text">
            {eligibility.body}
          </p>

          <p className="zfc-hc-eligibility__text">{eligibility.eligibleLabel}</p>

          <ul className="zfc-hc-eligibility__list">
            {eligibility.eligible.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <p className="zfc-hc-eligibility__text">
            {eligibility.ineligibleLabel}
          </p>

          <ul className="zfc-hc-eligibility__list">
            {eligibility.ineligible.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>

          <p className="zfc-hc-eligibility__text zfc-hc-eligibility__text--closing">
            {eligibility.closing}
          </p>
        </div>
      </section>

      <section className="zfc-hc-common" aria-labelledby="humanitarian-common-heading">
        <div className="zfc-hc-common__inner">
          <h2 id="humanitarian-common-heading" className="zfc-hc-common__heading zfc-heading-balanced">
            <ServiceHeadingText text={common.heading} />
          </h2>

          <div className="zfc-hc-common__grid">
            <div className="zfc-hc-common__media">
              <Image
                src={common.image}
                alt="Applicants holding passports and a phone for immigration support"
                width={1020}
                height={1716}
                className="zfc-hc-common__image"
              />
            </div>

            <div className="zfc-hc-common__content">
              <p className="zfc-hc-common__text">
                {common.intro}
              </p>

              <ul className="zfc-hc-common__list">
                {common.items.map((item) => (
                  <li key={item.title}>
                    <strong>{item.title}</strong> - {item.body}
                  </li>
                ))}
              </ul>

              <p className="zfc-hc-common__text">
                {common.closing}
              </p>
            </div>
          </div>
        </div>
      </section>

      <ServicesListSection
        className="zfc-svc-list--related"
        excludeSlug="humanitarian-compassionate"
        heading={(
          <>
            ZF Canada <strong>Immigration Consultants</strong> Offer Services Tailored to Your Needs
          </>
        )}
      />

      <section className="zfc-hc-strengthen" aria-labelledby="humanitarian-strengthen-heading">
        <div className="zfc-hc-strengthen__inner">
          <h2 id="humanitarian-strengthen-heading" className="zfc-hc-strengthen__heading zfc-heading-balanced">
            <ServiceHeadingText text={strengthen.heading} />
          </h2>

          <div className="zfc-hc-strengthen__top">
            <div className="zfc-hc-strengthen__intro">
              <p className="zfc-hc-strengthen__text">
                {strengthen.intro}
              </p>

              <ul className="zfc-hc-strengthen__list">
                {strengthen.circumstances.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </div>

            <div className="zfc-hc-strengthen__media">
              <Image
                src={strengthen.image}
                alt="Applicant holding a passport and boarding pass for travel to Canada"
                width={760}
                height={960}
                className="zfc-hc-strengthen__image"
              />
            </div>
          </div>

          <div className="zfc-hc-strengthen__block">
            <h3 className="zfc-hc-strengthen__subheading zfc-heading-balanced">
              <ServiceHeadingText text={strengthen.evidenceHeading} boldPhrases={["Strengthen Your Application"]} />
            </h3>
            <p className="zfc-hc-strengthen__text">
              {strengthen.evidenceIntro}
            </p>
            <ul className="zfc-hc-strengthen__list">
              {strengthen.evidence.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
            <p className="zfc-hc-strengthen__text">
              {strengthen.evidenceClosing}
            </p>
          </div>

          <div className="zfc-hc-strengthen__block">
            <h3 className="zfc-hc-strengthen__subheading zfc-heading-balanced">
              <ServiceHeadingText text={strengthen.processingHeading} boldPhrases={["Legal Support"]} />
            </h3>
            {strengthen.processingBody.split("\n\n").map((paragraph) => (
              <p key={paragraph} className="zfc-hc-strengthen__text">
                {paragraph}
              </p>
            ))}
          </div>
        </div>
      </section>

      <MapSection />
      <ContactSection
        id="humanitarian-journey-form"
        className="zfc-contact--journey zfc-contact--humanitarian"
        heading={"Start Your Canada\nImmigration"}
        headingHighlight="Journey Today"
        showNda
        visual={{
          type: "image",
          src: "/assets/canada-passport-journey-cropped.webp",
          alt: "Canadian passport held in front of a Canadian flag",
        }}
        idPrefix="humanitarian-journey"
      />
      <FAQSection questions={faq.questions} />

      <Footer />
    </div>
    </>
  );
}
