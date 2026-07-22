import type { Metadata } from "next";
import ServicesPageHeader from "@/components/services/ServicesPageHeader";
import ServiceDetailHero from "@/components/services/ServiceDetailHero";
import ContactFormCard from "@/components/contact/ContactFormCard";
import Footer from "@/components/home/Footer";
import ScrollToHash from "@/components/ScrollToHash";
import { getPageContent } from "@/lib/page-content-store";
import { renderLines } from "@/lib/renderLines";
import BreadcrumbJsonLd from "@/components/common/BreadcrumbJsonLd";
import { siteConfig } from "@/config/site";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Contact Us - ZFCanada",
  description:
    "Contact ZF Canada for trusted immigration advice. Speak with our experienced consultants for personalized guidance and immigration support.",
  alternates: { canonical: "/contact" },
  robots: { index: true, follow: true },
};

interface ContactContent {
  hero: { title: string; breadcrumb: string };
  office: { heading: string; sub: string; phone: string; email: string; address: string; mapEmbedUrl: string };
  formSection: { heading: string; sub: string };
  cta: { heading: string; text: string; buttonText: string; buttonHref: string };
}

const DEFAULTS: ContactContent = {
  hero: { title: "Contact Us", breadcrumb: "Contact us" },
  office: {
    heading: "FIND OUR OFFICE",
    sub: "Explore Our Office Worldwide",
    phone: "+1 (905) 858-5589",
    email: "info@zfcanada.com",
    address: "214-808 Britannia Rd W,\nMississauga, Ontario L5V 0A7,\nCanada",
    mapEmbedUrl: "https://www.google.com/maps?q=214-808+Britannia+Rd+W,+Mississauga,+Ontario+L5V+0A7,+Canada&output=embed",
  },
  formSection: { heading: "LET'S CONNECT", sub: "Don't Hesitate to Contact Us" },
  cta: {
    heading: "Choose The Right\nWay to Canada",
    text: "Navigate your immigration journey with clarity, expert guidance, and the right strategy.",
    buttonText: "Service More",
    buttonHref: "/services",
  },
};

export default async function ContactPage() {
  const cms = (await getPageContent("contact")) as Partial<ContactContent>;
  const hero        = { ...DEFAULTS.hero,        ...cms.hero };
  const office       = { ...DEFAULTS.office,      ...cms.office };
  const formSection = { ...DEFAULTS.formSection, ...cms.formSection };
  const cta          = { ...DEFAULTS.cta,         ...cms.cta };

  const telHref = `tel:${office.phone.replace(/[^\d+]/g, "")}`;

  return (
    <>
      <BreadcrumbJsonLd items={[
        { name: "Home", url: siteConfig.siteUrl },
        { name: "Contact Us", url: `${siteConfig.siteUrl}/contact` },
      ]} />
      <div className="zfc-contact-page">
      <ServicesPageHeader activePage="Contact" />

      <div className="zfc-about-hero-wrap">
        <ServiceDetailHero
          title={hero.title}
          image="/assets/zfc-passport-flight-banner.webp"
          breadcrumb={hero.breadcrumb}
        />
      </div>

      {/* ── Find Our Office section ── */}
      <section className="zfc-office">
        <div className="zfc-office__inner">

          {/* Heading */}
          <div className="zfc-office__header">
            <h2 className="zfc-office__heading">{office.heading}</h2>
            <p className="zfc-office__sub">{office.sub}</p>
          </div>

          {/* Three info items */}
          <div className="zfc-office__info-row">

            <div className="zfc-office__info-item">
              <div className="zfc-office__info-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07A19.5 19.5 0 0 1 4.11 12a19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.127.96.361 1.903.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.907.339 1.85.573 2.81.7A2 2 0 0 1 22 16.92z"/>
                </svg>
              </div>
              <div className="zfc-office__info-body">
                <span className="zfc-office__info-label">Call</span>
                <a href={telHref} className="zfc-office__info-value">{office.phone}</a>
              </div>
            </div>

            <div className="zfc-office__info-item">
              <div className="zfc-office__info-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/>
                  <polyline points="22,6 12,13 2,6"/>
                </svg>
              </div>
              <div className="zfc-office__info-body">
                <span className="zfc-office__info-label">Email</span>
                <a href={`mailto:${office.email}`} className="zfc-office__info-value">{office.email}</a>
              </div>
            </div>

            <div className="zfc-office__info-item">
              <div className="zfc-office__info-icon">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/>
                  <circle cx="12" cy="10" r="3"/>
                </svg>
              </div>
              <div className="zfc-office__info-body">
                <span className="zfc-office__info-label">Location</span>
                <span className="zfc-office__info-value">
                  {renderLines(office.address)}
                </span>
              </div>
            </div>

          </div>

          {/* Google Map embed */}
          <div className="zfc-office__map-wrap">
            <iframe
              className="zfc-office__map"
              src={office.mapEmbedUrl}
              allowFullScreen
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              title="ZF Canada Office Location"
            />
          </div>

        </div>
      </section>

      {/* ── Let's Contact heading + reused form ── */}
      <ScrollToHash />
      <div id="contact-form" className="zfc-contact-page__form-wrap" style={{ scrollMarginTop: "100px" }}>
        <div className="zfc-contact-page__form-header">
          <h2 className="zfc-contact-page__form-heading">{formSection.heading}</h2>
          <p className="zfc-contact-page__form-sub">{formSection.sub}</p>
        </div>
        <ContactFormCard />
      </div>

      {/* ── CTA Banner ── */}
      <section className="zfc-contact-cta" aria-label="Call to action">
        <div className="zfc-contact-cta__inner">
          <h2 className="zfc-contact-cta__heading">
            {renderLines(cta.heading)}
          </h2>
          <div className="zfc-contact-cta__right">
            <p className="zfc-contact-cta__text">{cta.text}</p>
            <a href={cta.buttonHref} className="zfc-contact-cta__btn">
              {cta.buttonText}
            </a>
          </div>
        </div>
      </section>

      <Footer />
    </div>
    </>
  );
}
