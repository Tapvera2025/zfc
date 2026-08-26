import ServicesPageHeader from "@/components/services/ServicesPageHeader";
import ServiceDetailHero from "@/components/services/ServiceDetailHero";
import BlogsSection from "@/components/home/BlogsSection";
import FAQSection from "@/components/home/FAQSection";
import Footer from "@/components/home/Footer";
import LocationsExplorer from "@/components/locations/LocationsExplorer";
import { listLocations } from "@/lib/location-store";

// Locations are admin-managed, so this list changes whenever someone
// publishes/edits one in the CMS. Revalidated the same way the location
// detail pages are (see (locations)/[city]/page.tsx).
export const revalidate = 3600;

function excerptFromHtml(html: string, maxLen = 168): string {
  const text = html.replace(/<[^>]+>/g, " ").replace(/\s+/g, " ").trim();
  if (text.length <= maxLen) return text;
  const cut = text.slice(0, maxLen);
  const lastSpace = cut.lastIndexOf(" ");
  return `${(lastSpace > 40 ? cut.slice(0, lastSpace) : cut).trim()}…`;
}

export default async function LocationsPage() {
  let locations: Awaited<ReturnType<typeof listLocations>>["locations"] = [];
  try {
    ({ locations } = await listLocations({ status: "published", limit: 500, sort: "city" }));
  } catch {
    // DB unavailable — render the page shell without location cards
  }

  const summaries = locations.map((loc) => ({
    id: loc.id,
    slug: loc.slug,
    city: loc.city,
    regionLabel: loc.regionLabel,
    excerpt: excerptFromHtml(loc.introBody),
    mapQuery: loc.mapQuery,
  }));

  return (
    <div className="zfc-services-page zfc-locations-page">
      <ServicesPageHeader activePage="Locations" />

      <div className="zfc-about-hero-wrap">
        <ServiceDetailHero
          title="Locations"
          image="/assets/zfc-passport-flight-banner.webp"
          breadcrumb="Locations"
        />
      </div>

      <LocationsExplorer locations={summaries} />
      <BlogsSection />
      <FAQSection heading="Frequently Asked Questions" />

      <Footer />
    </div>
  );
}
