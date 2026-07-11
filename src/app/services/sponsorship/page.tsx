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

export const metadata: Metadata = {
  title: "Sponsorship – ZF Canada Immigration Consultants",
  description:
    "ZF Canada assists Canadian citizens and permanent residents in sponsoring their family members for permanent residence. Expert sponsorship guidance from RCIC-IRB consultants.",
};


const sponsorshipIntroSummary =
  "The Canadian sponsorship program helps families reunite by allowing Canadian citizens and permanent residents to sponsor eligible family members for permanent residence.";

const sponsorshipIntroPoints = [
  {
    lead: "Eligible family members",
    text: "may include a spouse, common-law partner, children, parents, and grandparents.",
  },
  {
    lead: "Sponsor responsibility",
    text: "includes financially supporting the sponsored person and confirming they will not need social assistance in Canada.",
  },
  {
    lead: "Complete documentation",
    text: "is important because family sponsorship depends on eligibility, relationship proof, and the right supporting evidence.",
  },
];

const sponsorshipQualifiesBullets = [
  {
    lead: "Spouses",
    text: "and legally married partners",
  },
  {
    lead: "Common-law partners",
    text: "who have lived together in a marriage-like relationship",
  },
  {
    lead: "Conjugal partners",
    text: "in exceptional circumstances",
  },
  {
    lead: "Dependent children,",
    text: "including adopted children who meet eligibility requirements",
  },
  {
    lead: "Parents and grandparents",
    text: "through the Parents and Grandparents Sponsorship Program",
  },
  {
    lead: "Certain other relatives",
    text: "in limited situations where no closer family members are available for sponsorship",
  },
];

const sponsorshipEligibilityCriteria = [
  "The sponsor should be a Canadian citizen or permanent resident.",
  "The sponsor must be 18 years or older.",
  "The sponsor needs to meet all obligations related to sponsorship.",
  "The sponsor must financially support the sponsored relative during the required time frame.",
  "Additional requirements may depend on the program type, relationship, and applicant's immigration history.",
];

const sponsorshipProgramItems = [
  {
    title: "Spousal Sponsorship",
    text: "Canadian citizens and permanent residents may apply for their spouses or partners to receive permanent residency status. Proof of an authentic relationship and complete IRCC documentation are essential.",
  },
  {
    title: "Parents and Grandparents Sponsorship",
    text: "Canadian citizens and permanent residents may sponsor parents or grandparents for immigration to Canada when they meet IRCC eligibility requirements.",
  },
  {
    title: "Dependent Child Sponsorship",
    text: "Eligible Canadian citizens and permanent residents can sponsor dependent children so families can remain united in Canada.",
  },
];

const sponsorshipTrustBullets = [
  "Personalized guidance tailored to each family's situation",
  "Careful review of eligibility and supporting documents",
  "Clear communication throughout the application process",
  "Assistance with complex sponsorship and immigration matters",
  "Professional support from submission to final decision",
  "A client-focused approach built on integrity and transparency",
];

const sponsorshipFaqQuestions = [
  "How Do I Start My Canada Immigration Process?",
  "Benefits of Choosing ZF Canada?",
  "Can You Help With Refused Visa Applications?",
  "Do You Assist Clients Outside Canada?",
  "How Long Does the Immigration Process Take?",
  "Do You Provide Personalized Immigration Solutions?",
  "Can I Apply for Permanent Residency in Canada?",
  "How Can I Book a Consultation With ZF Canada?",
  "Is My Information Kept Confidential?",
];

export default function SponsorshipPage() {
  const title = "Sponsorship";

  return (
    <div className="zfc-services-page zfc-sponsorship-page">
      <ServicesPageHeader />
      <div className="zfc-about-hero-wrap">
        <ServiceDetailHero title={title} image="/assets/zfc-passport-flight-banner.webp" breadcrumb={title} />
      </div>

      <main className="zfc-sponsorship-intro" aria-labelledby="sponsorship-intro-heading">
        <div className="zfc-sponsorship-intro__inner">
          <h2 id="sponsorship-intro-heading" className="zfc-sponsorship-intro__heading zfc-heading-balanced">
            Helping Families Reunite Through
            <span><strong>Sponsorship in Canada</strong></span>
          </h2>

          <div className="zfc-sponsorship-intro__layout">
            <div className="zfc-sponsorship-intro__content">
              <h3 className="zfc-sponsorship-intro__subheading zfc-heading-balanced">
                What Is <strong>Sponsorship in Canada</strong>?
              </h3>

              <div className="zfc-sponsorship-intro__copy">
                <p className="zfc-sponsorship-intro__text">
                  {sponsorshipIntroSummary}
                </p>

                <ul className="zfc-sponsorship-intro__list">
                  {sponsorshipIntroPoints.map((item) => (
                    <li key={item.lead}>
                      <strong>{item.lead}</strong> - {item.text}
                    </li>
                  ))}
                </ul>
              </div>

              <Link href="/book-consultation" className="zfc-sponsorship-intro__cta">
                <span>Book a Consultation</span>
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M7 17 17 7" />
                  <path d="M8 7h9v9" />
                </svg>
              </Link>
            </div>

            <div className="zfc-sponsorship-intro__media">
              <Image
                src="/assets/sponsorship-family.webp"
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
            Who Qualifies for Family Sponsorship in
            <span><strong>Canada?</strong></span>
          </h2>

          <div className="zfc-sponsorship-qualifies__layout">
            <div className="zfc-sponsorship-qualifies__media">
              <Image
                src="/assets/sponsorship-qualifies-family.webp"
                alt="Family sitting by a lake while learning about sponsorship eligibility"
                width={484}
                height={910}
                sizes="(max-width: 900px) calc(100vw - 40px), 406px"
                className="zfc-sponsorship-qualifies__image"
              />
            </div>

            <div className="zfc-sponsorship-qualifies__content">
              <p className="zfc-sponsorship-qualifies__text">
                To be eligible for Family Sponsorship in Canada, both the sponsor and the sponsored individual need to fulfill particular criteria set out by IRCC (Immigration, Refugees, and Citizenship Canada). Normally, the sponsor should be a Canadian citizen or permanent resident, have attained 18 years or older, and have the capability to meet all obligations related to sponsorship.
              </p>

              <p className="zfc-sponsorship-qualifies__text">
                The family sponsorship program in Canada enables individuals to sponsor particular members of their family for residency. Possible sponsors for this program could include:
              </p>

              <ul className="zfc-sponsorship-qualifies__list">
                {sponsorshipQualifiesBullets.map((item) => (
                  <li key={item.lead}>
                    <strong>{item.lead}</strong> {item.text}
                  </li>
                ))}
              </ul>

              <ul className="zfc-sponsorship-qualifies__criteria-list">
                {sponsorshipEligibilityCriteria.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>

              <p className="zfc-sponsorship-qualifies__text">
                Due to the diversity of criteria used, one may benefit from receiving expert advice prior to applying for sponsorship in order to comply with all relevant eligibility criteria.
              </p>

              <Link href="/book-consultation" className="zfc-sponsorship-qualifies__cta">
                <span>Speak With an Advisor</span>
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
            {sponsorshipProgramItems.map((program, index) => (
              <li key={program.title} className="zfc-sponsorship-programs__item">
                <h2
                  id={index === 0 ? "sponsorship-programs-heading" : undefined}
                  className="zfc-sponsorship-programs__heading"
                >
                  {program.title}
                </h2>
                <p className="zfc-sponsorship-programs__text">
                  {program.text}
                </p>
              </li>
            ))}
          </ul>

          <div className="zfc-sponsorship-programs__media">
            <Image
              src="/assets/sponsorship-programs-family.webp"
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
            ZF Canada <strong>Immigration Solutions &amp; Immigration Consultants</strong>
            <br />
            Offer Services Tailored to Your Needs
          </>
        )}
      />

      <section className="zfc-sponsorship-trust" aria-labelledby="sponsorship-trust-heading">
        <div className="zfc-sponsorship-trust__inner">
          <div className="zfc-sponsorship-trust__block">
            <h2 id="sponsorship-trust-heading" className="zfc-sponsorship-trust__heading zfc-heading-balanced">
              Why Families Trust ZF Canada for
              <span><strong>Sponsorship Applications</strong></span>
            </h2>

            <p className="zfc-sponsorship-trust__text">
              At ZF Canada, we understand that family sponsorship applications are about more than paperwork—they are about bringing loved ones together. Families trust us because we provide:
            </p>

            <ul className="zfc-sponsorship-trust__list">
              {sponsorshipTrustBullets.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>

            <p className="zfc-sponsorship-trust__text">
              Our goal is to help make your sponsorship journey as smooth and stress-free as possible.
            </p>
          </div>

          <div className="zfc-sponsorship-trust__block">
            <h2 className="zfc-sponsorship-trust__heading zfc-sponsorship-trust__heading--narrow zfc-heading-balanced">
              Begin Your Family Sponsorship
              <span><strong>Application Today</strong></span>
            </h2>

            <p className="zfc-sponsorship-trust__text">
              Reuniting with your loved ones starts with the right guidance. Whether you are sponsoring a spouse, child, parent, or grandparent, ZF Canada is here to help. Our team can assess your eligibility, prepare your application, and support you throughout the process.
            </p>

            <p className="zfc-sponsorship-trust__call">
              Call +1(905)858-5589 today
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
      <FAQSection questions={sponsorshipFaqQuestions} />

      <Footer />
    </div>
  );
}
