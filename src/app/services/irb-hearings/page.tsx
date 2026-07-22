import type { Metadata } from "next";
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
  title: "IRB Hearings & Appeals Canada | Legal Support | ZF Canada",
  description:
    "Get trusted legal support for IRB hearings and appeals in Canada. Receive professional guidance throughout your immigration case.",
  alternates: { canonical: "/services/irb-hearings" },
  robots: { index: true, follow: true },
};

interface IrbHearingsContent {
  hero: { title: string };
  intro: { heading: string; subheading: string; body: string; image: string };
  board: { heading: string; image: string; body: string };
  services: { heading: string; image: string };
  divisions: { items: { title: string; body: string }[] };
  hearing: { heading: string; intro: string; list: string[]; image: string };
  closing: { heading: string; image: string; mistakes: string[]; consultationHeading: string; consultationBody: string; consultationImage: string };
  faq: { questions: string[] };
}

export default async function IrbHearingsPage() {
  const content = (await getPageContent("svc-irb-hearings")) as IrbHearingsContent;
  const { hero, intro, board, services, divisions, hearing, closing, faq } = content;

  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", url: siteConfig.siteUrl },
        { name: "Services", url: `${siteConfig.siteUrl}/services` },
        { name: "IRB Hearings & Appeals", url: `${siteConfig.siteUrl}/services/irb-hearings` },
      ]} />
      <div className="zfc-services-page zfc-irb-page">
      <ServicesPageHeader />
      <div className="zfc-about-hero-wrap">
        <ServiceDetailHero title={hero.title} image="/assets/zfc-passport-flight-banner.webp" breadcrumb={hero.title} parent={{ label: "Services", href: "/services" }} />
      </div>

      <main className="zfc-irb-intro" aria-labelledby="irb-intro-heading">
        <div className="zfc-irb-intro__inner">
          <h2 id="irb-intro-heading" className="zfc-irb-intro__heading zfc-heading-balanced">
            <ServiceHeadingText text={intro.heading} />
          </h2>

          <div className="zfc-irb-intro__layout">
            <div className="zfc-irb-intro__copy">
              <h3 className="zfc-irb-intro__subheading zfc-heading-balanced">
                <ServiceHeadingText text={intro.subheading} boldPhrases={["IRB Hearing and Appeal Support"]} />
              </h3>

              {intro.body.split("\n\n").map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="zfc-irb-intro__image-wrap">
              <Image
                src={intro.image}
                alt="Immigration consultants reviewing an IRB case together"
                width={522}
                height={654}
                sizes="(max-width: 820px) calc(100vw - 48px), 42vw"
                className="zfc-irb-intro__image"
                priority
              />
            </div>
          </div>
        </div>
      </main>

      <section className="zfc-irb-board" aria-labelledby="irb-board-heading">
        <div className="zfc-irb-board__inner">
          <h2 id="irb-board-heading" className="zfc-irb-board__heading zfc-heading-balanced">
            <ServiceHeadingText text={board.heading} />
          </h2>

          <div className="zfc-irb-board__layout">
            <div className="zfc-irb-board__image-wrap">
              <Image
                src={board.image}
                alt="A Canadian flag displayed during an immigration hearing"
                width={498}
                height={285}
                sizes="(max-width: 820px) calc(100vw - 48px), 447px"
                className="zfc-irb-board__image"
              />
            </div>

            <p className="zfc-irb-board__body">
              {board.body}
            </p>
          </div>
        </div>
      </section>

      <section className="zfc-irb-services" aria-labelledby="irb-services-heading">
        <div className="zfc-irb-services__inner">
          <h2 id="irb-services-heading" className="zfc-irb-services__heading zfc-heading-balanced">
            <ServiceHeadingText text={services.heading} />
          </h2>

          <div className="zfc-irb-services__image-wrap">
            <Image
              src={services.image}
              alt="People receiving immigration consultation support"
              width={1144}
              height={613}
              sizes="(max-width: 1288px) calc(100vw - 48px), 1240px"
              className="zfc-irb-services__image"
            />
          </div>
        </div>
      </section>

      <section className="zfc-irb-divisions" aria-label="IRB hearing and appeal divisions">
        <div className="zfc-irb-divisions__inner">
          {divisions.items.map((division) => (
            <article key={division.title} className="zfc-irb-divisions__item">
              <h3 className="zfc-irb-divisions__heading">{division.title}</h3>
              {division.body.split("\n\n").map((paragraph) => (
                <p key={paragraph} className="zfc-irb-divisions__body">{paragraph}</p>
              ))}
            </article>
          ))}
        </div>
      </section>

      <ServicesListSection
        className="zfc-svc-list--related"
        excludeSlug="irb-hearings"
        heading={(
          <>
            ZF Canada <strong>Immigration Consultants</strong> Offer Services Tailored to Your Needs
          </>
        )}
      />

      <section className="zfc-irb-hearing" aria-labelledby="irb-hearing-heading">
        <div className="zfc-irb-hearing__inner">
          <h2 id="irb-hearing-heading" className="zfc-irb-hearing__heading zfc-heading-balanced">
            <ServiceHeadingText text={hearing.heading} boldPhrases={["IRB Hearing"]} />
          </h2>

          <div className="zfc-irb-hearing__layout">
            <div className="zfc-irb-hearing__copy">
              <p className="zfc-irb-hearing__body">
                {hearing.intro}
              </p>

              <ul className="zfc-irb-hearing__points">
                {hearing.list.map((point) => (
                  <li key={point}>{point}</li>
                ))}
              </ul>
            </div>

            <div className="zfc-irb-hearing__image-wrap">
              <Image
                src={hearing.image}
                alt="Approved visa application documents and stamp"
                width={522}
                height={520}
                sizes="(max-width: 820px) calc(100vw - 48px), 586px"
                className="zfc-irb-hearing__image"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="zfc-irb-closing" aria-labelledby="irb-mistakes-heading">
        <div className="zfc-irb-closing__inner">
          <h2 id="irb-mistakes-heading" className="zfc-irb-closing__heading zfc-heading-balanced">
            <ServiceHeadingText text={closing.heading} boldPhrases={["IRB Cases"]} />
          </h2>

          <div className="zfc-irb-closing__mistakes-layout">
            <div className="zfc-irb-closing__image-wrap zfc-irb-closing__image-wrap--mistakes">
              <Image
                src={closing.image}
                alt="Canadian flag pinned on a map of Canada"
                width={522}
                height={520}
                sizes="(max-width: 820px) calc(100vw - 48px), 587px"
                className="zfc-irb-closing__image"
              />
            </div>

            <ul className="zfc-irb-closing__mistakes-list">
              {closing.mistakes.map((mistake) => (
                <li key={mistake}>{mistake}</li>
              ))}
            </ul>
          </div>

          <div className="zfc-irb-closing__consultation-layout">
            <div className="zfc-irb-closing__consultation-copy">
              <h2 className="zfc-irb-closing__consultation-heading zfc-heading-balanced">
                <ServiceHeadingText text={closing.consultationHeading} />
              </h2>
              <p className="zfc-irb-closing__consultation-body">
                {closing.consultationBody}
              </p>
              <a href="tel:+19058585589" className="zfc-irb-closing__call">
                Call +1 (905) 858-5589
              </a>
              <p className="zfc-irb-closing__call-note">
                to schedule your consultation and take the next step with confidence.
              </p>
            </div>

            <div className="zfc-irb-closing__image-wrap zfc-irb-closing__image-wrap--consultation">
              <Image
                src={closing.consultationImage}
                alt="Canadian visa application and passport on a Canadian flag"
                width={448}
                height={462}
                sizes="(max-width: 820px) calc(100vw - 48px), 504px"
                className="zfc-irb-closing__image"
              />
            </div>
          </div>
        </div>
      </section>

      <MapSection />
      <ContactSection
        id="irb-hearings-journey-form"
        className="zfc-contact--journey zfc-contact--irb-hearings"
        heading={"Start Your Canada\nImmigration"}
        headingHighlight="Journey Today"
        showNda
        visual={{
          type: "image",
          src: "/assets/canada-passport-journey-cropped.webp",
          alt: "Canadian passport held in front of a Canadian flag",
        }}
        idPrefix="irb-hearings-journey"
      />
      <FAQSection questions={faq.questions} />

      <Footer />
    </div>
    </>
  );
}
