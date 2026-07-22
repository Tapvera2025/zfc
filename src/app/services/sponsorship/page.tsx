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
  title: "Family Sponsorship Canada | Sponsoring Spouse to Canada",
  description:
    "Reunite with your loved ones through Family Sponsorship Canada. Get expert guidance for a smooth and successful sponsorship application.",
  alternates: { canonical: "/services/sponsorship" },
  robots: { index: true, follow: true },
};

interface SponsorshipContent {
  hero: { title: string };
  intro: { heading: string; subheading: string; body: string; items: { title: string; body: string }[]; ctaText: string; image: string };
  qualifies: { heading: string; image: string; body: string; items: { title: string; body: string }[]; criteria: string[]; closing: string; ctaText: string };
  programs: { items: { title: string; body: string }[]; image: string };
  trust: { heading: string; intro: string; list: string[]; closing: string; ctaHeading: string; ctaText: string };
  faq: { questions: string[] };
}

export default async function SponsorshipPage() {
  const content = (await getPageContent("svc-sponsorship")) as SponsorshipContent;
  const { hero, intro, qualifies, programs, trust, faq } = content;

  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", url: siteConfig.siteUrl },
        { name: "Services", url: `${siteConfig.siteUrl}/services` },
        { name: "Family Sponsorship", url: `${siteConfig.siteUrl}/services/sponsorship` },
      ]} />
      <div className="zfc-services-page zfc-sponsorship-page">
      <ServicesPageHeader />
      <div className="zfc-about-hero-wrap">
        <ServiceDetailHero title={hero.title} image="/assets/zfc-passport-flight-banner.webp" breadcrumb={hero.title} parent={{ label: "Services", href: "/services" }} />
      </div>

      <main className="zfc-sponsorship-intro" aria-labelledby="sponsorship-intro-heading">
        <div className="zfc-sponsorship-intro__inner">
          <h2 id="sponsorship-intro-heading" className="zfc-sponsorship-intro__heading zfc-heading-balanced">
            <ServiceHeadingText text={intro.heading} />
          </h2>

          <div className="zfc-sponsorship-intro__layout">
            <div className="zfc-sponsorship-intro__content">
              <h3 className="zfc-sponsorship-intro__subheading zfc-heading-balanced">
                <ServiceHeadingText text={intro.subheading} />
              </h3>

              <div className="zfc-sponsorship-intro__copy">
                <p className="zfc-sponsorship-intro__text">
                  {intro.body}
                </p>

                <ul className="zfc-sponsorship-intro__list">
                  {intro.items.map((item) => (
                    <li key={item.title}>
                      <strong>{item.title}</strong> - {item.body}
                    </li>
                  ))}
                </ul>
              </div>

              <Link href="/book-consultation" className="zfc-sponsorship-intro__cta">
                <span>{intro.ctaText}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 17 17 7" />
                  <path d="M8 7h9v9" />
                </svg>
              </Link>
            </div>

            <div className="zfc-sponsorship-intro__media">
              <Image
                src={intro.image}
                alt="Family smiling together while preparing for sponsorship in Canada"
                width={496}
                height={610}
                sizes="(max-width: 900px) calc(100vw - 40px), 416px"
                className="zfc-sponsorship-intro__image"
                priority={false}
              />
            </div>
          </div>
        </div>
      </main>

      <section className="zfc-sponsorship-qualifies" aria-labelledby="sponsorship-qualifies-heading">
        <div className="zfc-sponsorship-qualifies__inner">
          <h2 id="sponsorship-qualifies-heading" className="zfc-sponsorship-qualifies__heading zfc-heading-balanced">
            <ServiceHeadingText text={qualifies.heading} />
          </h2>

          <div className="zfc-sponsorship-qualifies__layout">
            <div className="zfc-sponsorship-qualifies__media">
              <Image
                src={qualifies.image}
                alt="Family sitting by a lake while learning about sponsorship eligibility"
                width={484}
                height={910}
                sizes="(max-width: 900px) calc(100vw - 40px), 406px"
                className="zfc-sponsorship-qualifies__image"
              />
            </div>

            <div className="zfc-sponsorship-qualifies__content">
              {qualifies.body.split("\n\n").map((paragraph) => (
                <p key={paragraph} className="zfc-sponsorship-qualifies__text">
                  {paragraph}
                </p>
              ))}

              <ul className="zfc-sponsorship-qualifies__list">
                {qualifies.items.map((item) => (
                  <li key={item.title}>
                    <strong>{item.title}</strong> {item.body}
                  </li>
                ))}
              </ul>

              <ul className="zfc-sponsorship-qualifies__criteria-list">
                {qualifies.criteria.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <p className="zfc-sponsorship-qualifies__text">
                {qualifies.closing}
              </p>

              <Link href="/book-consultation" className="zfc-sponsorship-qualifies__cta">
                <span>{qualifies.ctaText}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 17 17 7" />
                  <path d="M8 7h9v9" />
                </svg>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="zfc-sponsorship-programs" aria-labelledby="sponsorship-programs-heading">
        <div className="zfc-sponsorship-programs__inner">
          <ul className="zfc-sponsorship-programs__list">
            {programs.items.map((program, index) => (
              <li key={program.title} className="zfc-sponsorship-programs__item">
                <h2
                  id={index === 0 ? "sponsorship-programs-heading" : undefined}
                  className="zfc-sponsorship-programs__heading"
                >
                  {program.title}
                </h2>
                <p className="zfc-sponsorship-programs__text">
                  {program.body}
                </p>
              </li>
            ))}
          </ul>

          <div className="zfc-sponsorship-programs__media">
            <Image
              src={programs.image}
              alt="Family holding a Canadian flag outside their home"
              width={1233}
              height={650}
              sizes="(max-width: 900px) calc(100vw - 40px), 1040px"
              className="zfc-sponsorship-programs__image"
            />
          </div>
        </div>
      </section>

      <ServicesListSection
        className="zfc-svc-list--related"
        excludeSlug="sponsorship"
        heading={(
          <>
            ZF Canada <strong>Immigration Consultants</strong> Offer Services Tailored to Your Needs
          </>
        )}
      />

      <section className="zfc-sponsorship-trust" aria-labelledby="sponsorship-trust-heading">
        <div className="zfc-sponsorship-trust__inner">
          <div className="zfc-sponsorship-trust__block">
            <h2 id="sponsorship-trust-heading" className="zfc-sponsorship-trust__heading zfc-heading-balanced">
              <ServiceHeadingText text={trust.heading} />
            </h2>

            <p className="zfc-sponsorship-trust__text">
              {trust.intro}
            </p>

            <ul className="zfc-sponsorship-trust__list">
              {trust.list.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <p className="zfc-sponsorship-trust__text">
              {trust.closing}
            </p>
          </div>

          <div className="zfc-sponsorship-trust__block">
            <h2 className="zfc-sponsorship-trust__heading zfc-sponsorship-trust__heading--narrow zfc-heading-balanced">
              <ServiceHeadingText text={trust.ctaHeading} />
            </h2>

            <p className="zfc-sponsorship-trust__text">
              {trust.ctaText}
            </p>

            <p className="zfc-sponsorship-trust__call">
              Call +1(905)858-5589
            </p>

            <p className="zfc-sponsorship-trust__text zfc-sponsorship-trust__text--closing">
              to take the first step toward bringing your family together in Canada.
            </p>
          </div>
        </div>
      </section>

      <MapSection />
      <ContactSection
        id="sponsorship-journey-form"
        className="zfc-contact--journey zfc-contact--sponsorship"
        heading={"Start Your Canada\nImmigration"}
        headingHighlight="Journey Today"
        showNda
        visual={{
          type: "image",
          src: "/assets/canada-passport-journey-cropped.webp",
          alt: "Canadian passport held in front of a Canadian flag",
        }}
        idPrefix="sponsorship-journey"
      />
      <FAQSection questions={faq.questions} />

      <Footer />
    </div>
    </>
  );
}
