export const dynamic = "force-dynamic";

import HeroSection from "@/components/home/HeroSection";
import ServicesPageHeader from "@/components/services/ServicesPageHeader";
import AboutSection from "@/components/home/AboutSection";
import HomeWhoWeAreSection from "@/components/home/HomeWhoWeAreSection";
import ServicesSection from "@/components/home/ServicesSection";
import AssessmentBannerSection from "@/components/home/AssessmentBannerSection";
import StatsSection from "@/components/home/StatsSection";
import CountriesSection from "@/components/home/CountriesSection";
import VisaStepsSection from "@/components/home/VisaStepsSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import MapSection from "@/components/home/MapSection";
import VideoTestimonialsSection from "@/components/home/VideoTestimonialsSection";
import BlogsSection from "@/components/home/BlogsSection";
import ContactSection from "@/components/home/ContactSection";
import FAQSection from "@/components/home/FAQSection";
import Footer from "@/components/home/Footer";
import { HOME_ABOUT_BODY, HOME_ABOUT_HEADING } from "@/lib/home-about-content";
import { getPageContent } from "@/lib/page-content-store";

type HomeContent = {
  hero?: { title?: string; subtitle?: string; description?: string; ctaText?: string; ctaHref?: string; videoUrl?: string };
  about?: { heading?: string; body?: string };
  whyWeAre?: { heading?: string; introParagraphs?: string[]; services?: string[]; closingParagraph?: string; ctaText?: string; ctaHref?: string; image?: string };
  stats?: { label: string; value: string }[];
  servicesSection?: { heading?: string; intro?: string; cards?: { title: string; description: string; href: string; image?: string }[] };
  countries?: { heading?: string; body?: string; otherCount?: string };
  testimonialsSection?: { heading?: string; subheading?: string };
  testimonials?: { photo: string; text: string; name: string; role: string; rating: number }[];
  whyChooseSection?: { heading?: string; cards?: { title: string; body: string }[] };
  visaStepsSection?: { heading?: string; ctaText?: string; steps?: { title: string; body: string }[] };
  videoTestimonialsSection?: { reviews?: { text: string; name: string; role: string; rating: number }[] };
  faqSection?: { heading?: string; questions?: string[]; answers?: string[] };
  mapSection?: { embedUrl?: string };
};

const REQUESTED_HOME_HERO = {
  title: "Welcome to\nZF Canada",
  subtitle: "Immigration Consultants Canada",
  description: "Book a consultation with trusted immigration consultants in Canada to explore your visa, PR, and permit options.",
  ctaText: "Explore More",
  ctaHref: "/about",
  videoUrl: "/assets/home-hero-banner-video.webm",
};

const STALE_HOME_HERO = {
  title: "We Speak for You.\nWe Make the Law Work for You.",
  subtitle: "Regulated Canadian Immigration Consultants helping families, students, workers and businesses navigate Canada's immigration system.",
  ctaText: "Get Free Consultation",
  ctaHref: "/free-assessment",
};

const STALE_HOME_ABOUT_HEADINGS = new Set([
  "About ZF Canada",
]);

const STALE_HOME_ABOUT_BODY_MARKERS = [
  "full-service immigration firm based in Mississauga",
  "leading immigration consultancy firm in Canada",
  "Established in 1992",
];

const REQUESTED_HOME_SERVICES_HEADING =
  "ZF Canada Immigration Consultants Offer Services Tailored to Your Needs";

const STALE_HOME_SERVICES_HEADINGS = new Set([
  "ZF Canada Immigration Solutions & Immigration Consultants Offer Services Tailored to Your Needs",
  "ZF Immigration Solutions & Immigration Consultants offer services tailored to your needs",
]);

const REQUESTED_HOME_WHY_CHOOSE_HEADING =
  "Why Choose ZF Canada for All Immigration Services?";

const STALE_HOME_WHY_CHOOSE_HEADINGS = new Set([
  "Why choose ZF Canada Immigration for a Visa Application",
  "Why Choose ZF Canada for All Immigration Services",
]);

const REQUESTED_HOME_COUNTRIES_HEADING =
  "Licensed Canada Immigration Consultant Serving Applicants From All Over the World";

const STALE_HOME_COUNTRIES_HEADINGS = new Set([
  "Licensed Canada Immigration Consultant serving Applicants From Anywhere",
  "Licensed Canada Immigration\nConsultant serving Applicants\nFrom Anywhere",
  "Licensed Canada Immigration\\nConsultant serving Applicants\\nFrom Anywhere",
]);

function resolveHomeHero(hero: HomeContent["hero"]) {
  return {
    title: hero?.title && hero.title !== STALE_HOME_HERO.title ? hero.title : REQUESTED_HOME_HERO.title,
    subtitle: hero?.subtitle && hero.subtitle !== STALE_HOME_HERO.subtitle ? hero.subtitle : REQUESTED_HOME_HERO.subtitle,
    description: hero?.description || REQUESTED_HOME_HERO.description,
    ctaText: hero?.ctaText && hero.ctaText !== STALE_HOME_HERO.ctaText ? hero.ctaText : REQUESTED_HOME_HERO.ctaText,
    ctaHref: hero?.ctaHref && hero.ctaHref !== STALE_HOME_HERO.ctaHref ? hero.ctaHref : REQUESTED_HOME_HERO.ctaHref,
    videoUrl: hero?.videoUrl || REQUESTED_HOME_HERO.videoUrl,
  };
}

function resolveHomeAbout(about: HomeContent["about"]) {
  const hasStaleBody = STALE_HOME_ABOUT_BODY_MARKERS.some((marker) =>
    about?.body?.includes(marker)
  );

  return {
    heading: about?.heading && !STALE_HOME_ABOUT_HEADINGS.has(about.heading)
      ? about.heading
      : HOME_ABOUT_HEADING,
    body: about?.body && !hasStaleBody
      ? about.body
      : HOME_ABOUT_BODY,
  };
}

function resolveHomeServicesHeading(heading: string | undefined) {
  return heading && !STALE_HOME_SERVICES_HEADINGS.has(heading)
    ? heading
    : REQUESTED_HOME_SERVICES_HEADING;
}

function resolveHomeWhyChooseHeading(heading: string | undefined) {
  return heading && !STALE_HOME_WHY_CHOOSE_HEADINGS.has(heading)
    ? heading
    : REQUESTED_HOME_WHY_CHOOSE_HEADING;
}

function resolveHomeCountriesHeading(heading: string | undefined) {
  return heading && !STALE_HOME_COUNTRIES_HEADINGS.has(heading)
    ? heading
    : REQUESTED_HOME_COUNTRIES_HEADING;
}

export default async function HomePage() {
  const cmsRaw = await getPageContent("home");
  const cms = cmsRaw as HomeContent;
  const hero = resolveHomeHero(cms?.hero);
  const about = resolveHomeAbout(cms?.about);
  const servicesHeading = resolveHomeServicesHeading(cms?.servicesSection?.heading);
  const whyChooseHeading = resolveHomeWhyChooseHeading(cms?.whyChooseSection?.heading);
  const countriesHeading = resolveHomeCountriesHeading(cms?.countries?.heading);

  return (
    <main className="zfc-home-page bg-white min-h-screen overflow-x-hidden">
      <ServicesPageHeader activePage="Home" />

      {/* ── Hero card: constrained + rounded on all sides ── */}
      <div
        className="flex justify-center items-start box-border"
        style={{ padding: "clamp(14px, 2.3vw, 30px)" }}
      >
        <div
          className="zfc-home-hero-frame relative w-full rounded-[28px] overflow-hidden flex flex-col mx-auto"
          style={{ minHeight: "calc(100svh - clamp(28px, 4.6vw, 60px))" }}
        >
          <HeroSection
            title={hero.title}
            subtitle={hero.subtitle}
            description={hero.description}
            ctaText={hero.ctaText}
            ctaHref={hero.ctaHref}
            videoUrl={hero.videoUrl}
          />
        </div>
      </div>

      {/* ── All other sections: full width ── */}
      <AboutSection
        heading={about.heading}
        body={about.body}
      />
      <HomeWhoWeAreSection
        heading={cms?.whyWeAre?.heading}
        introParagraphs={cms?.whyWeAre?.introParagraphs}
        services={cms?.whyWeAre?.services}
        closingParagraph={cms?.whyWeAre?.closingParagraph}
        ctaText={cms?.whyWeAre?.ctaText}
        ctaHref={cms?.whyWeAre?.ctaHref}
        image={cms?.whyWeAre?.image}
      />
      <ServicesSection
        heading={servicesHeading}
        intro={cms?.servicesSection?.intro}
        cards={cms?.servicesSection?.cards}
      />
      <AssessmentBannerSection
        heading={whyChooseHeading}
        cards={cms?.whyChooseSection?.cards}
      />
      <StatsSection stats={cms?.stats} />
      <CountriesSection
        heading={countriesHeading}
        body={cms?.countries?.body}
        otherCount={cms?.countries?.otherCount}
      />
      <VisaStepsSection
        heading={cms?.visaStepsSection?.heading}
        ctaText={cms?.visaStepsSection?.ctaText}
        steps={cms?.visaStepsSection?.steps}
      />
      <VideoTestimonialsSection reviews={cms?.videoTestimonialsSection?.reviews} />
      <TestimonialsSection
        heading={cms?.testimonialsSection?.heading}
        subheading={cms?.testimonialsSection?.subheading}
        testimonials={cms?.testimonials}
      />
      <MapSection embedUrl={cms?.mapSection?.embedUrl} />
      <BlogsSection />
      <ContactSection
        visual={{
          type: "image",
          src: "/assets/home-contact-form-laptop.webp",
          alt: "Client completing the ZF Canada contact form on a laptop",
        }}
      />
      <FAQSection
        heading={cms?.faqSection?.heading}
        questions={cms?.faqSection?.questions}
        answers={cms?.faqSection?.answers}
      />
      <Footer />
    </main>
  );
}
