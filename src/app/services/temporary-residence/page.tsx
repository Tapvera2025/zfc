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
  title: "Temporary Residence Canada | Visa & Permit Support",
  description:
    "Apply for temporary residence in Canada with expert guidance for visitor visas, work permits, and study permits.",
  alternates: { canonical: "/services/temporary-residence" },
  robots: { index: true, follow: true },
};

interface TemporaryResidenceContent {
  hero: { title: string };
  intro: { heading: string; subheading: string; body: string; ctaText: string; image: string };
  services: { heading: string; body: string; image: string };
  applications: { items: { title: string; body: string }[] };
  refusals: { heading: string; image: string; body: string; listLabel: string; list: string[]; closing: string; ctaText: string };
  documents: { heading: string; image: string; items: { title: string; body: string }[] };
  process: { helpHeading: string; helpBody: string };
  faq: { questions: string[] };
}

export default async function TemporaryResidencePage() {
  const content = (await getPageContent("svc-temporary-residence")) as TemporaryResidenceContent;
  const { hero, intro, services, applications, refusals, documents, process, faq } = content;

  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", url: siteConfig.siteUrl },
        { name: "Services", url: `${siteConfig.siteUrl}/services` },
        { name: "Temporary Residence", url: `${siteConfig.siteUrl}/services/temporary-residence` },
      ]} />
      <div className="zfc-services-page zfc-temporary-residence-page">
      <ServicesPageHeader />
      <div className="zfc-about-hero-wrap">
        <ServiceDetailHero title={hero.title} image="/assets/zfc-passport-flight-banner.webp" breadcrumb={hero.title} parent={{ label: "Services", href: "/services" }} />
      </div>

      <main className="zfc-temporary-intro" aria-labelledby="temporary-intro-heading">
        <div className="zfc-temporary-intro__inner">
          <h2 id="temporary-intro-heading" className="zfc-temporary-intro__heading zfc-heading-balanced">
            <ServiceHeadingText text={intro.heading} />
          </h2>

          <div className="zfc-temporary-intro__layout">
            <div className="zfc-temporary-intro__copy">
              <h3 className="zfc-temporary-intro__subheading zfc-heading-balanced">
                <ServiceHeadingText text={intro.subheading} />
              </h3>
              <HtmlContent html={intro.body} className="zfc-temporary-intro__body" />
              <Link href="/book-consultation" className="zfc-temporary-intro__cta">
                {intro.ctaText}
                <span aria-hidden="true">↗</span>
              </Link>
            </div>

            <div className="zfc-temporary-intro__image-wrap">
              <Image
                src={intro.image}
                alt="Travellers holding passports and travel documents"
                width={522}
                height={314}
                sizes="(max-width: 820px) calc(100vw - 48px), 586px"
                className="zfc-temporary-intro__image"
                priority
              />
            </div>
          </div>
        </div>
      </main>

      <section className="zfc-temporary-services" aria-labelledby="temporary-services-heading">
        <div className="zfc-temporary-services__inner">
          <h2 id="temporary-services-heading" className="zfc-temporary-services__heading zfc-heading-balanced">
            <ServiceHeadingText text={services.heading} />
          </h2>
          <HtmlContent html={services.body} className="zfc-temporary-services__body" />

          <div className="zfc-temporary-services__image-wrap">
            <Image
              src={services.image}
              alt="People holding Canadian flags"
              width={1144}
              height={613}
              sizes="(max-width: 1320px) calc(100vw - 48px), 1284px"
              className="zfc-temporary-services__image"
            />
          </div>
        </div>
      </section>

      <section className="zfc-temporary-applications" aria-label="Temporary residence application types">
        <div className="zfc-temporary-applications__inner">
          {applications.items.map((application) => (
            <article key={application.title} className="zfc-temporary-applications__item">
              <h3 className="zfc-temporary-applications__heading">{application.title}</h3>
              <p className="zfc-temporary-applications__body">{application.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="zfc-temporary-refusals" aria-labelledby="temporary-refusals-heading">
        <div className="zfc-temporary-refusals__inner">
          <h2 id="temporary-refusals-heading" className="zfc-temporary-refusals__heading zfc-heading-balanced">
            <ServiceHeadingText text={refusals.heading} />
          </h2>

          <div className="zfc-temporary-refusals__image-wrap">
            <Image
              src={refusals.image}
              alt="Smiling visitor with Canadian flag face paint"
              width={1262}
              height={520}
              sizes="(max-width: 1320px) calc(100vw - 48px), 1284px"
              className="zfc-temporary-refusals__image"
            />
          </div>

          <div className="zfc-temporary-refusals__copy">
            <HtmlContent html={refusals.body} />

            <p className="zfc-temporary-refusals__lead">
              {refusals.listLabel}
            </p>

            <ul className="zfc-temporary-refusals__list">
              {refusals.list.map((reason) => (
                <li key={reason}>{reason}</li>
              ))}
            </ul>

            <HtmlContent html={refusals.closing} />
          </div>

          <div className="zfc-temporary-refusals__cta-wrap">
            <Link href="/book-consultation" className="zfc-temporary-refusals__cta">
              {refusals.ctaText}
              <span aria-hidden="true">↗</span>
            </Link>
          </div>
        </div>
      </section>

      <ServicesListSection
        className="zfc-svc-list--related"
        excludeSlug="temporary-residence"
        heading={(
          <>
            ZF Canada <strong>Immigration Consultants</strong> Offer Services Tailored to Your Needs
          </>
        )}
      />

      <section className="zfc-temporary-documents" aria-labelledby="temporary-documents-heading">
        <div className="zfc-temporary-documents__inner">
          <h2 id="temporary-documents-heading" className="zfc-temporary-documents__heading zfc-heading-balanced">
            <ServiceHeadingText text={documents.heading} />
          </h2>

          <div className="zfc-temporary-documents__image-wrap">
            <Image
              src={documents.image}
              alt="Visa application form and stamped passport"
              width={1168}
              height={520}
              sizes="(max-width: 1080px) calc(100vw - 48px), 1040px"
              className="zfc-temporary-documents__image"
            />
          </div>

          <ul className="zfc-temporary-documents__list">
            {documents.items.map((document) => (
              <li key={document.title}>
                <strong>{document.title}</strong> – {document.body}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="zfc-temporary-process" aria-labelledby="temporary-process-heading">
        <h2 id="temporary-process-heading" className="zfc-temporary-process__heading zfc-heading-balanced">
          Our Temporary Residence
          <span><strong>Application Process</strong></span>
        </h2>

        <div className="zfc-temporary-process__graphic" aria-label="Temporary residence application process steps">
          <Image
            src="/assets/temporary-residence-process.webp"
            alt=""
            width={1440}
            height={155}
            sizes="100vw"
            className="zfc-temporary-process__graphic-image"
          />
        </div>

        <div className="zfc-temporary-process__help">
          <h2 className="zfc-heading-balanced"><ServiceHeadingText text={process.helpHeading} /></h2>
          <HtmlContent html={process.helpBody} />
          <a href="tel:+19058585589">Call +1 (905) 858-5589</a>
        </div>
      </section>

      <MapSection />
      <ContactSection
        id="temporary-residence-journey-form"
        className="zfc-contact--journey zfc-contact--temporary-residence"
        heading={"Start Your Canada\nImmigration"}
        headingHighlight="Journey Today"
        showNda
        visual={{
          type: "image",
          src: "/assets/canada-passport-journey-cropped.webp",
          alt: "Canadian passport held in front of a Canadian flag",
        }}
        idPrefix="temporary-residence-journey"
      />
      <FAQSection questions={faq.questions} />

      <Footer />
    </div>
    </>
  );
}
