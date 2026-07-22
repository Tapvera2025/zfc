import type { Metadata } from "next";
import Link from "next/link";
import ServicesPageHeader from "@/components/services/ServicesPageHeader";
import ServiceDetailHero from "@/components/services/ServiceDetailHero";
import ServicesListSection from "@/components/services/ServicesListSection";
import Footer from "@/components/home/Footer";
import Image from "next/image";
import ServiceHeadingText from "@/components/common/ServiceHeadingText";
import { getPageContent } from "@/lib/page-content-store";
import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Permanent Residency Canada | PR Consultant Canada",
  description:
    "Get professional help from a trusted PR consultant in Canada for your permanent residency application and immigration pathway.",
  alternates: { canonical: "/services/permanent-residency" },
  robots: { index: true, follow: true },
};

interface PermanentResidencyContent {
  hero: { title: string };
  intro: { heading: string; subheading: string; body: string; ctaText: string; image: string };
  benefits: { heading: string; intro: string; image: string };
  benefitList: { heading: string; items: { title: string; body: string }[] };
  eligibility: { heading: string; image: string; body: string; ctaText: string };
  basic: { heading: string; image: string; intro: string; items: { title: string; body: string }[]; closing: string };
  refusals: { heading: string; image: string; intro: string; list: string[]; closing: string };
  process: { heading: string; body: string };
}

export default async function PermanentResidencyPage() {
  const content = (await getPageContent("svc-permanent-residency")) as PermanentResidencyContent;
  const { hero, intro, benefits, benefitList, eligibility, basic, refusals, process } = content;

  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", url: siteConfig.siteUrl },
        { name: "Services", url: `${siteConfig.siteUrl}/services` },
        { name: "Permanent Residency", url: `${siteConfig.siteUrl}/services/permanent-residency` },
      ]} />
      <div className="zfc-services-page zfc-permanent-residency-page">
      <ServicesPageHeader />
      <div className="zfc-about-hero-wrap">
        <ServiceDetailHero title={hero.title} image="/assets/zfc-passport-flight-banner.webp" breadcrumb={hero.title} parent={{ label: "Services", href: "/services" }} />
      </div>

      <main className="zfc-permanent-residency-intro" aria-labelledby="permanent-residency-intro-heading">
        <div className="zfc-permanent-residency-intro__inner">
          <h2 id="permanent-residency-intro-heading" className="zfc-permanent-residency-intro__heading zfc-heading-balanced">
            <ServiceHeadingText text={intro.heading} />
          </h2>

          <div className="zfc-permanent-residency-intro__layout">
            <div className="zfc-permanent-residency-intro__content">
              <h3 className="zfc-permanent-residency-intro__subheading zfc-heading-balanced">
                <ServiceHeadingText text={intro.subheading} />
              </h3>

              <div className="zfc-permanent-residency-intro__copy">
                {intro.body.split("\n\n").map((para) => (
                  <p key={para}>{para}</p>
                ))}
              </div>

              <Link href="/book-consultation" className="zfc-permanent-residency-intro__cta">
                <span>{intro.ctaText}</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 17 17 7" />
                  <path d="M8 7h9v9" />
                </svg>
              </Link>
            </div>

            <div className="zfc-permanent-residency-intro__media">
              <Image
                src={intro.image}
                alt="Permanent residency applicant handing over a passport and travel documents"
                width={522}
                height={444}
                sizes="(max-width: 900px) calc(100vw - 40px), 522px"
                className="zfc-permanent-residency-intro__image"
                priority={false}
              />
            </div>
          </div>
        </div>
      </main>

      <section className="zfc-permanent-residency-benefits" aria-labelledby="permanent-residency-benefits-heading">
        <div className="zfc-permanent-residency-benefits__inner">
          <h2 id="permanent-residency-benefits-heading" className="zfc-permanent-residency-benefits__heading zfc-heading-balanced">
            <ServiceHeadingText text={benefits.heading} />
          </h2>

          <p className="zfc-permanent-residency-benefits__intro">
            {benefits.intro}
          </p>

          <div className="zfc-permanent-residency-benefits__media">
            <Image
              src={benefits.image}
              alt="Approved Canadian permanent residency application with Canadian flag"
              width={1144}
              height={613}
              sizes="(max-width: 1280px) calc(100vw - 40px), 1144px"
              className="zfc-permanent-residency-benefits__image"
            />
          </div>
        </div>
      </section>

      <section className="zfc-permanent-residency-benefit-list" aria-labelledby="permanent-residency-benefit-list-heading">
        <div className="zfc-permanent-residency-benefit-list__inner">
          <h2 id="permanent-residency-benefit-list-heading" className="zfc-permanent-residency-benefit-list__heading zfc-heading-balanced">
            <ServiceHeadingText text={benefitList.heading} />
          </h2>

          <ul className="zfc-permanent-residency-benefit-list__items">
            {benefitList.items.map((benefit) => (
              <li key={benefit.title} className="zfc-permanent-residency-benefit-list__item">
                <strong>{benefit.title}</strong>
                {" – "}
                {benefit.body}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="zfc-permanent-residency-eligibility" aria-labelledby="permanent-residency-eligibility-heading">
        <div className="zfc-permanent-residency-eligibility__inner">
          <h2 id="permanent-residency-eligibility-heading" className="zfc-permanent-residency-eligibility__heading zfc-heading-balanced">
            <ServiceHeadingText text={eligibility.heading} />
          </h2>

          <div className="zfc-permanent-residency-eligibility__media">
            <Image
              src={eligibility.image}
              alt="Canadian ballot box with Canadian flags"
              width={1262}
              height={520}
              sizes="(max-width: 1280px) calc(100vw - 40px), 1108px"
              className="zfc-permanent-residency-eligibility__image"
            />
          </div>

          <div className="zfc-permanent-residency-eligibility__copy">
            {eligibility.body.split("\n\n").map((para) => (
              <p key={para}>{para}</p>
            ))}
          </div>

          <Link href="/book-consultation" className="zfc-permanent-residency-eligibility__cta">
            <span>{eligibility.ctaText}</span>
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M7 17 17 7" />
              <path d="M8 7h9v9" />
            </svg>
          </Link>
        </div>
      </section>

      <section className="zfc-permanent-residency-basic" aria-labelledby="permanent-residency-basic-heading">
        <div className="zfc-permanent-residency-basic__inner">
          <h2 id="permanent-residency-basic-heading" className="zfc-permanent-residency-basic__heading zfc-heading-balanced">
            <ServiceHeadingText text={basic.heading} />
          </h2>

          <div className="zfc-permanent-residency-basic__media">
            <Image
              src={basic.image}
              alt="Person holding a large Canadian flag against the sky"
              width={1262}
              height={643}
              sizes="(max-width: 1280px) calc(100vw - 40px), 1108px"
              className="zfc-permanent-residency-basic__image"
            />
          </div>

          <div className="zfc-permanent-residency-basic__content">
            <p className="zfc-permanent-residency-basic__intro">
              {basic.intro}
            </p>

            <ul className="zfc-permanent-residency-basic__list">
              {basic.items.map((requirement) => (
                <li key={requirement.title} className="zfc-permanent-residency-basic__item">
                  <strong>{requirement.title}</strong>
                  {" – "}
                  {requirement.body}
                </li>
              ))}
            </ul>

            <p className="zfc-permanent-residency-basic__closing">
              {basic.closing}
            </p>
          </div>
        </div>
      </section>

      <section className="zfc-permanent-residency-refusals" aria-labelledby="permanent-residency-refusals-heading">
        <div className="zfc-permanent-residency-refusals__inner">
          <h2 id="permanent-residency-refusals-heading" className="zfc-permanent-residency-refusals__heading zfc-heading-balanced">
            <ServiceHeadingText text={refusals.heading} />
          </h2>

          <div className="zfc-permanent-residency-refusals__media">
            <Image
              src={refusals.image}
              alt="People holding Canadian flags at an outdoor gathering"
              width={1168}
              height={520}
              sizes="(max-width: 1280px) calc(100vw - 40px), 980px"
              className="zfc-permanent-residency-refusals__image"
            />
          </div>

          <div className="zfc-permanent-residency-refusals__content">
            <p className="zfc-permanent-residency-refusals__intro">
              {refusals.intro}
            </p>

            <ul className="zfc-permanent-residency-refusals__list">
              {refusals.list.map((reason) => (
                <li key={reason} className="zfc-permanent-residency-refusals__item">
                  {reason}
                </li>
              ))}
            </ul>

            <p className="zfc-permanent-residency-refusals__closing">
              {refusals.closing}
            </p>
          </div>
        </div>
      </section>

      <ServicesListSection
        className="zfc-svc-list--related"
        excludeSlug="permanent-residency"
        heading={(
          <>
            ZF Canada <strong>Immigration Consultants</strong> Offer Services Tailored to Your Needs
          </>
        )}
      />

      <section className="zfc-permanent-residency-process" aria-label="How we help you apply for Permanent Residency in Canada">
        <div className="zfc-permanent-residency-process__top">
          <div className="zfc-permanent-residency-process__timeline" aria-label="Permanent residency application process">
            <Image
              src="/assets/permanent-residency-process-wave.webp"
              alt="How we help you apply for Permanent Residency in Canada: Initial Consultation, Eligibility Assessment, Program Selection, Document Collection, Application Preparation, Application Submission, Application Monitoring, and Ongoing Support"
              width={1440}
              height={288}
              sizes="100vw"
              className="zfc-permanent-residency-process__wave"
            />
          </div>
        </div>

        <div className="zfc-permanent-residency-process__content">
          <h3 className="zfc-permanent-residency-process__cta-heading zfc-heading-balanced">
            <ServiceHeadingText text={process.heading} />
          </h3>

          <p className="zfc-permanent-residency-process__body">
            {process.body}
          </p>

          <p className="zfc-permanent-residency-process__contact">
            <a href="tel:+19058585589">contact us at +1 (905) 858-5589</a>
          </p>

          <p className="zfc-permanent-residency-process__note">
            to discuss your options and take the next step toward building your future in Canada.
          </p>
        </div>
      </section>

      <Footer />
    </div>
    </>
  );
}
