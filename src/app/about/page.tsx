import ServicesPageHeader from "@/components/services/ServicesPageHeader";
import AboutHero from "@/components/about/AboutHero";
import AboutIntroSection from "@/components/about/AboutIntroSection";
import AboutCommitmentSection from "@/components/about/AboutCommitmentSection";
import StatsSection from "@/components/home/StatsSection";
import CountriesSection from "@/components/home/CountriesSection";
import TestimonialsSection from "@/components/home/TestimonialsSection";
import MapSection from "@/components/home/MapSection";
import VideoTestimonialsSection from "@/components/home/VideoTestimonialsSection";
import ContactSection from "@/components/home/ContactSection";
import Footer from "@/components/home/Footer";
export default function AboutPage() {
  return (
    <div className="zfc-about-page">
      <ServicesPageHeader activePage="About Us" />
      <div className="zfc-about-hero-wrap">
        <AboutHero title="About Us" />
        <AboutIntroSection
          heading="ZF Canada - Trusted Canada Visa Consultants Since 1992"
          body={"ZF Canada is a trusted Canada Visa Consultant guiding individuals, families, and businesses through the Canadian immigration process. Since 1992, we have provided expert advice and personal assistance to clients around the world.\n\nThe company is led by Sufian Ahmed (RCIC-IRB) alongside a team of professionals who provide reliable advice and tailored immigration strategies. Sufian is an active member of the College of Immigration and Citizenship Consultants (CICC), the main regulator for immigration consultants in Canada.\n\nWith decades of experience, the ZF Canada team is known for honest guidance, careful preparation, and responsive service. We stay up to date on Canadian immigration laws to help clients move forward accurately and efficiently.\n\nIntegrity, transparency, and client-first service are central to our work. For refused or complicated applications, our team can evaluate your situation, explain your options, and guide you toward the best path for reaching your immigration goals in Canada."}
        />
      </div>
      <StatsSection />
      <AboutCommitmentSection />
      <CountriesSection />
      <TestimonialsSection />
      <MapSection />
      <VideoTestimonialsSection />
      <ContactSection
        id="about-journey-form"
        className="zfc-contact--journey"
        heading={"Start Your Canada\nImmigration"}
        headingHighlight="Journey Today"
        showNda
        visual={{
          type: "image",
          src: "/assets/canada-passport-journey-cropped.webp",
          alt: "Canadian passport held in front of a Canadian flag",
        }}
        idPrefix="about-journey"
      />
      <Footer />
    </div>
  );
}
