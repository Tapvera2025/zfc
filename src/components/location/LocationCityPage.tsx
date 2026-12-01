import Image from "next/image";
import ServicesPageHeader from "@/components/services/ServicesPageHeader";
import ServiceDetailHero from "@/components/services/ServiceDetailHero";
import ServicesListSection from "@/components/services/ServicesListSection";
import FAQSection from "@/components/home/FAQSection";
import ContactFormCard from "@/components/contact/ContactFormCard";
import LocationMap from "@/components/common/LocationMap";
import Footer from "@/components/home/Footer";
import type { Location } from "@/types/admin";

export default function LocationCityPage({ location }: { location: Location }) {
  const faqQuestions = location.faqs.length ? location.faqs.map((f) => f.question) : undefined;
  const faqAnswers   = location.faqs.length ? location.faqs.map((f) => f.answer)   : undefined;

  return (
    <div className="zfc-location-page">
      <ServicesPageHeader activePage="" />

      {/* Same banner image as every other inner page — intentionally not
          per-location, so all location pages look consistent site-wide. */}
      <div className="zfc-about-hero-wrap">
        <ServiceDetailHero
          title={location.city}
          image="/assets/zfc-passport-flight-banner.webp"
          breadcrumb={location.city}
        />
      </div>

      <main>
        {/* Hero: leaf mark + heading + admin-authored intro content */}
        <section className="zfc-location-intro" aria-label={`Immigration consultants serving ${location.city}`}>
          <div className="zfc-location-intro__inner">
            <Image
              src="/assets/location-maple-leaf.webp"
              alt=""
              width={238}
              height={223}
              className="zfc-location-intro__leaf"
              priority
            />
            <h2 className="zfc-location-intro__title">{location.heroHeading}</h2>
            <div
              className="zfc-location-intro__body"
              // Content authored via the admin rich-text editor (src/components/admin/rich-text-editor.tsx).
              dangerouslySetInnerHTML={{ __html: location.introBody }}
            />
          </div>
        </section>

        {/* Services cards — same section used on the /services page */}
        <ServicesListSection />

        {/* Map — centered on this location's own city/region, not a fixed office embed */}
        <section className="zfc-location-map" aria-label={`Map of ${location.city}`}>
          <div className="zfc-location-map__inner">
            <div className="zfc-location-map__frame">
              <LocationMap
                query={location.mapQuery}
                title={`Map of ${location.city}, ${location.regionLabel}`}
              />
            </div>
          </div>
        </section>

        {/* FAQs — location-specific if the admin added any, generic fallback otherwise */}
        <FAQSection heading={location.faqHeading} questions={faqQuestions} answers={faqAnswers} />

        {/* Contact form, tagged with which location page it was submitted from.
            Reuses the same form-section styling as /contact (contact.css). */}
        <div className="zfc-contact-page__form-wrap">
          <div className="zfc-contact-page__form-header">
            <h2 className="zfc-contact-page__form-heading">GET IN TOUCH</h2>
            <p className="zfc-contact-page__form-sub">
              Speak with a licensed immigration consultant about your options in {location.city}
            </p>
          </div>
          <ContactFormCard sourcePage={`/${location.slug}`} prefillCity={location.city} />
        </div>
      </main>

      <Footer />
    </div>
  );
}
