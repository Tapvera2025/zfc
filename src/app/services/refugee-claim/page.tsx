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

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Refugee Claim Applications – Legal Help | ZF Canada",
  description:
    "Get trusted legal support for your refugee claim or appeal in Canada. Receive professional guidance throughout the immigration process.",
  alternates: { canonical: "/services/refugee-claim" },
  robots: { index: true, follow: true },
};

interface RefugeeClaimContent {
  hero: { title: string };
  intro: { heading: string; subheading: string; body: string; image: string };
  eligibility: { heading: string; image: string; body: string };
  process: { heading: string; steps: { title: string; body: string }[]; ctaText: string };
  refusals: { heading: string; list: string[]; image: string };
  strengthen: { heading: string; body: string; image: string };
  start: { heading: string; body: string };
  faq: { questions: string[] };
}

export default async function RefugeeClaimPage() {
  const content = (await getPageContent("svc-refugee-claim")) as RefugeeClaimContent;
  const { hero, intro, eligibility, process, refusals, strengthen, start, faq } = content;

  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", url: siteConfig.siteUrl },
        { name: "Services", url: `${siteConfig.siteUrl}/services` },
        { name: "Refugee Claim", url: `${siteConfig.siteUrl}/services/refugee-claim` },
      ]} />
      <div className="zfc-services-page zfc-refugee-claim-page">
      <ServicesPageHeader />
      <div className="zfc-about-hero-wrap">
        <ServiceDetailHero title={hero.title} image="/assets/zfc-passport-flight-banner.webp" breadcrumb={hero.title} parent={{ label: "Services", href: "/services" }} />
      </div>

      <section className="zfc-refugee-claim-intro" aria-labelledby="refugee-claim-intro-heading">
        <div className="zfc-refugee-claim-intro__inner">
          <h2 id="refugee-claim-intro-heading" className="zfc-refugee-claim-intro__heading zfc-heading-balanced">
            <ServiceHeadingText text={intro.heading} />
          </h2>

          <div className="zfc-refugee-claim-intro__layout">
            <div className="zfc-refugee-claim-intro__content">
              <h3 className="zfc-refugee-claim-intro__subheading zfc-heading-balanced">
                <ServiceHeadingText text={intro.subheading} />
              </h3>
              <p className="zfc-refugee-claim-intro__text">
                {intro.body}
              </p>
            </div>

            <div className="zfc-refugee-claim-intro__media">
              <Image
                src={intro.image}
                alt="Immigration professionals reviewing a refugee claim application"
                width={496}
                height={310}
                sizes="(max-width: 900px) calc(100vw - 40px), 496px"
                className="zfc-refugee-claim-intro__image"
                priority={false}
              />
            </div>
          </div>
        </div>
      </section>

      <section className="zfc-refugee-claim-eligibility" aria-labelledby="refugee-claim-eligibility-heading">
        <div className="zfc-refugee-claim-eligibility__inner">
          <h2 id="refugee-claim-eligibility-heading" className="zfc-refugee-claim-eligibility__heading zfc-heading-balanced">
            <ServiceHeadingText text={eligibility.heading} />
          </h2>

          <div className="zfc-refugee-claim-eligibility__layout">
            <div className="zfc-refugee-claim-eligibility__media">
              <Image
                src={eligibility.image}
                alt="Person holding a passport beside a Canadian flag"
                width={486}
                height={285}
                sizes="(max-width: 900px) calc(100vw - 40px), 486px"
                className="zfc-refugee-claim-eligibility__image"
              />
            </div>

            <p className="zfc-refugee-claim-eligibility__text">
              {eligibility.body}
            </p>
          </div>
        </div>
      </section>

      <section className="zfc-refugee-claim-process" aria-labelledby="refugee-claim-process-heading">
        <div className="zfc-refugee-claim-process__inner">
          <h2 id="refugee-claim-process-heading" className="zfc-refugee-claim-process__heading zfc-heading-balanced">
            <ServiceHeadingText text={process.heading} />
          </h2>

          <ol className="zfc-refugee-claim-process__steps">
            {process.steps.map((step) => (
              <li key={step.title} className="zfc-refugee-claim-process__step">
                <h3 className="zfc-refugee-claim-process__step-title">{step.title}</h3>
                <p className="zfc-refugee-claim-process__step-description">{step.body}</p>
              </li>
            ))}
          </ol>

          <div className="zfc-refugee-claim-process__cta-wrap">
            <Link href="/book-consultation" className="zfc-refugee-claim-process__cta">
              <span>{process.ctaText}</span>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M7 17 17 7" />
                <path d="M8 7h9v9" />
              </svg>
            </Link>
          </div>
        </div>
      </section>

      <ServicesListSection
        className="zfc-svc-list--related"
        excludeSlug="refugee-claim"
        heading={(
          <>
            ZF Canada <strong>Immigration Consultants</strong> Offer Services Tailored to Your Needs
          </>
        )}
      />

      <section className="zfc-refugee-claim-refusals" aria-labelledby="refugee-claim-refusals-heading">
        <div className="zfc-refugee-claim-refusals__inner">
          <h2 id="refugee-claim-refusals-heading" className="zfc-refugee-claim-refusals__heading zfc-heading-balanced">
            <ServiceHeadingText text={refusals.heading} boldPhrases={["Refugee Claims Are Refused"]} />
          </h2>

          <div className="zfc-refugee-claim-refusals__layout">
            <ul className="zfc-refugee-claim-refusals__list">
              {refusals.list.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <div className="zfc-refugee-claim-refusals__media">
              <Image
                src={refusals.image}
                alt="People waiting for refugee claim decisions in front of the Toronto skyline"
                width={682}
                height={360}
                sizes="(max-width: 900px) calc(100vw - 40px), 714px"
                className="zfc-refugee-claim-refusals__image"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="zfc-refugee-claim-strengthen" aria-labelledby="refugee-claim-strengthen-heading">
        <div className="zfc-refugee-claim-strengthen__inner">
          <h2 id="refugee-claim-strengthen-heading" className="zfc-refugee-claim-strengthen__heading zfc-heading-balanced">
            <ServiceHeadingText text={strengthen.heading} />
          </h2>

          <div className="zfc-refugee-claim-strengthen__layout">
            <div className="zfc-refugee-claim-strengthen__copy">
              {strengthen.body.split("\n\n").map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="zfc-refugee-claim-strengthen__media">
              <Image
                src={strengthen.image}
                alt="Family standing in front of a Canadian flag"
                width={574}
                height={449}
                sizes="(max-width: 900px) calc(100vw - 40px), 602px"
                className="zfc-refugee-claim-strengthen__image"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="zfc-refugee-claim-start" aria-labelledby="refugee-claim-start-heading">
        <div className="zfc-refugee-claim-start__inner">
          <h2 id="refugee-claim-start-heading" className="zfc-refugee-claim-start__heading zfc-heading-balanced">
            <ServiceHeadingText text={start.heading} />
          </h2>

          <p className="zfc-refugee-claim-start__text">
            {start.body}
          </p>

          <a href="tel:+19058585589" className="zfc-refugee-claim-start__call">
            Call +1 (905) 858-5589
          </a>
          <p className="zfc-refugee-claim-start__closing">
            to schedule a confidential consultation and discuss your case.
          </p>
        </div>
      </section>

      <MapSection />
      <ContactSection
        id="refugee-claim-journey-form"
        className="zfc-contact--journey zfc-contact--refugee-claim"
        heading={"Start Your Canada\nImmigration"}
        headingHighlight="Journey Today"
        showNda
        visual={{
          type: "image",
          src: "/assets/canada-passport-journey-cropped.webp",
          alt: "Canadian passport held in front of a Canadian flag",
        }}
        idPrefix="refugee-claim-journey"
      />
      <FAQSection questions={faq.questions} />

      <Footer />
    </div>
    </>
  );
}
