import type { Metadata } from "next";
import Link from "next/link";
import ServicesPageHeader from "@/components/services/ServicesPageHeader";
import ServiceDetailHero from "@/components/services/ServiceDetailHero";
import ServicesListSection from "@/components/services/ServicesListSection";
import MapSection from "@/components/home/MapSection";
import ContactSection from "@/components/home/ContactSection";
import FAQSection from "@/components/home/FAQSection";
import Footer from "@/components/home/Footer";
import Image from "next/image";
import ServiceHeadingText from "@/components/common/ServiceHeadingText";
import { getPageContent } from "@/lib/page-content-store";
import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import { siteConfig } from "@/config/site";
import { HtmlContent } from "@/lib/renderLines";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "PR Card Renewal & Canadian Citizenship Support | ZF Canada",
  description:
    "Receive expert guidance for PR card renewal and Canadian citizenship applications, from eligibility checks to document preparation and submission.",
  alternates: { canonical: "/services/pr-card-citizenship" },
  robots: { index: true, follow: true },
};

interface PrCardCitizenshipContent {
  hero: { title: string };
  intro: { heading: string; subheading: string; body: string; ctaText: string; image: string };
  benefits: { heading: string; intro: string; image: string; listLabel: string; items: { title: string; body: string }[]; closing: string };
  citizenship: { heading: string; image: string; body: string; ctaText: string };
  checklist: { heading: string; list: string[]; closing: string };
  help: { heading: string; ctaHeading: string; ctaText: string };
  faq: { questions: string[] };
}

export default async function PrCardCitizenshipPage() {
  const content = (await getPageContent("svc-pr-card-citizenship")) as PrCardCitizenshipContent;
  const { hero, intro, benefits, citizenship, checklist, help, faq } = content;

  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", url: siteConfig.siteUrl },
        { name: "Services", url: `${siteConfig.siteUrl}/services` },
        { name: "PR Card & Citizenship", url: `${siteConfig.siteUrl}/services/pr-card-citizenship` },
      ]} />
      <div className="zfc-services-page zfc-pr-card-page">
      <ServicesPageHeader />
      <div className="zfc-about-hero-wrap">
        <ServiceDetailHero title={hero.title} image="/assets/zfc-passport-flight-banner.webp" breadcrumb={hero.title} parent={{ label: "Services", href: "/services" }} />
      </div>

      <main className="zfc-pr-card-intro" aria-labelledby="pr-card-intro-heading">
        <div className="zfc-pr-card-intro__inner">
          <h2 id="pr-card-intro-heading" className="zfc-pr-card-intro__heading zfc-heading-balanced">
            <ServiceHeadingText text={intro.heading} />
          </h2>

          <div className="zfc-pr-card-intro__layout">
            <div className="zfc-pr-card-intro__image-wrap">
              <Image
                src={intro.image}
                alt="Passport, boarding passes, and Canadian visa application form"
                width={499}
                height={370}
                sizes="(max-width: 820px) calc(100vw - 48px), 536px"
                className="zfc-pr-card-intro__image"
                priority
              />
            </div>

            <div className="zfc-pr-card-intro__copy">
              <h3 className="zfc-heading-balanced">
                <ServiceHeadingText text={intro.subheading} boldPhrases={["PR Cards and Canadian Citizenship"]} />
              </h3>
              <HtmlContent html={intro.body} />
              <Link href="/book-consultation" className="zfc-pr-card-intro__cta">
                {intro.ctaText}
                <span aria-hidden="true">↗</span>
              </Link>
            </div>
          </div>
        </div>
      </main>

      <section className="zfc-pr-card-benefits" aria-labelledby="pr-card-benefits-heading">
        <div className="zfc-pr-card-benefits__inner">
          <h2 id="pr-card-benefits-heading" className="zfc-pr-card-benefits__heading zfc-heading-balanced">
            <ServiceHeadingText text={benefits.heading} />
          </h2>
          <HtmlContent html={benefits.intro} className="zfc-pr-card-benefits__intro" />

          <div className="zfc-pr-card-benefits__image-wrap">
            <Image
              src={benefits.image}
              alt="Canadian passport held in front of a Canadian flag"
              width={1143}
              height={613}
              sizes="(max-width: 1280px) calc(100vw - 48px), 1230px"
              className="zfc-pr-card-benefits__image"
            />
          </div>

          <p className="zfc-pr-card-benefits__lead">
            {benefits.listLabel}
          </p>
          <ul className="zfc-pr-card-benefits__list">
            {benefits.items.map((benefit) => (
              <li key={benefit.title}>
                <span className="zfc-pr-card-benefits__benefit-title">{benefit.title}</span>
                <span className="zfc-pr-card-benefits__benefit-text">{benefit.body}</span>
              </li>
            ))}
          </ul>
          <HtmlContent html={benefits.closing} className="zfc-pr-card-benefits__closing" />
        </div>
      </section>

      <section className="zfc-pr-card-citizenship" aria-labelledby="pr-card-citizenship-heading">
        <div className="zfc-pr-card-citizenship__inner">
          <h2 id="pr-card-citizenship-heading" className="zfc-pr-card-citizenship__heading zfc-heading-balanced">
            <ServiceHeadingText text={citizenship.heading} />
          </h2>

          <div className="zfc-pr-card-citizenship__image-wrap">
            <Image
              src={citizenship.image}
              alt="Canadian passport and citizenship application paperwork"
              width={1262}
              height={520}
              sizes="(max-width: 1080px) calc(100vw - 48px), 1040px"
              className="zfc-pr-card-citizenship__image"
            />
          </div>

          <HtmlContent html={citizenship.body} className="zfc-pr-card-citizenship__body" />

          <div className="zfc-pr-card-citizenship__cta-wrap">
            <Link href="/book-consultation" className="zfc-pr-card-citizenship__cta">
              {citizenship.ctaText}
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      <section className="zfc-pr-card-citizenship-checklist" aria-labelledby="pr-card-checklist-heading">
        <div className="zfc-pr-card-citizenship-checklist__inner">
          <h2 id="pr-card-checklist-heading" className="zfc-pr-card-citizenship-checklist__heading zfc-heading-balanced">
            <ServiceHeadingText text={checklist.heading} />
          </h2>
          <ul className="zfc-pr-card-citizenship-checklist__list">
            {checklist.list.map((item) => <li key={item}>{item}</li>)}
          </ul>
          <HtmlContent html={checklist.closing} className="zfc-pr-card-citizenship-checklist__closing" />
        </div>
      </section>

      <ServicesListSection
        className="zfc-svc-list--related"
        excludeSlug="pr-card-citizenship"
        heading={(
          <>
            ZF Canada <strong>Immigration Consultants</strong> Offer Services Tailored to Your Needs
          </>
        )}
      />

      <section className="zfc-pr-card-help" aria-labelledby="pr-card-help-heading">
        <div className="zfc-pr-card-help__heading-wrap">
          <h2 id="pr-card-help-heading" className="zfc-pr-card-help__heading zfc-heading-balanced">
            <ServiceHeadingText text={help.heading} />
          </h2>
        </div>

        <div className="zfc-pr-card-help__timeline" aria-label="PR card and citizenship application support process">
          <Image
            src="/assets/pr-card-citizenship-help-wave.webp"
            alt="How we help with PR Card and Citizenship applications: Initial Consultation, Eligibility Assessment, Document Checklist Preparation, Application Review, Application Submission, Follow-Up Support, Responding to Additional Requests, and Decision Guidance"
            width={1440}
            height={101}
            sizes="100vw"
            className="zfc-pr-card-help__wave"
          />
        </div>

        <div className="zfc-pr-card-help__cta">
          <h2 className="zfc-pr-card-help__cta-heading zfc-heading-balanced">
            <ServiceHeadingText text={help.ctaHeading} />
          </h2>
          <HtmlContent html={help.ctaText} className="zfc-pr-card-help__cta-text" />
          <p className="zfc-pr-card-help__call">
            <a href="tel:+19058585589">Call +1 (905) 858-5589</a>
          </p>
          <p className="zfc-pr-card-help__cta-text zfc-pr-card-help__cta-text--closing">
            to get started with trusted immigration support.
          </p>
        </div>
      </section>

      <MapSection />
      <ContactSection
        id="pr-card-citizenship-journey-form"
        className="zfc-contact--journey zfc-contact--pr-card"
        heading={"Start Your Canada\nImmigration"}
        headingHighlight="Journey Today"
        showNda
        visual={{
          type: "image",
          src: "/assets/canada-passport-journey-cropped.webp",
          alt: "Canadian passport held in front of a Canadian flag",
        }}
        idPrefix="pr-card-citizenship-journey"
      />
      <FAQSection questions={faq.questions} />

      <Footer />
    </div>
    </>
  );
}
