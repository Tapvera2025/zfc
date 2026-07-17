import { notFound } from "next/navigation";
import type { Metadata } from "next";
import LocationCityPage from "@/components/location/LocationCityPage";
import { getLocationBySlug, listPublishedSlugs } from "@/lib/location-store";
import { siteConfig } from "@/config/site";

type CityRouteParams = { city: string };

// Same fixed banner every location page (and every other inner page) uses —
// there's no per-location override, see LocationCityPage.
const BANNER_IMAGE = "/assets/zfc-passport-flight-banner.webp";

// ISR safety net — the admin editor also calls revalidatePath() on save/delete,
// so edits go out immediately; this just re-checks periodically as a backstop.
export const revalidate = 3600;

// A location the admin creates after the last build must still render — it
// won't be in generateStaticParams yet, so it's rendered on first request
// and cached from then on.
export const dynamicParams = true;

export async function generateStaticParams() {
  const slugs = await listPublishedSlugs();
  return slugs.map((city) => ({ city }));
}

export async function generateMetadata(
  { params }: { params: Promise<CityRouteParams> }
): Promise<Metadata> {
  const { city } = await params;
  const location = await getLocationBySlug(city);
  if (!location || location.status !== "published") return {};

  const title = location.seo.metaTitle || location.heroHeading;
  const description =
    location.seo.metaDescription ||
    `ZF Canada provides immigration consulting services for clients in ${location.city}, ${location.regionLabel}, including permanent residence, temporary residence, sponsorship, study permits, work permits, and more.`;
  const canonical = location.seo.canonicalUrl || `${siteConfig.siteUrl}/${location.slug}`;
  const ogImage = location.seo.ogImage || BANNER_IMAGE;

  return {
    title,
    description,
    alternates: { canonical },
    // TEMP: sitewide noindex,nofollow while the site is still being finished
    // — overrides the per-location admin toggle below. Revert to the
    // commented-out line once ready to go live and be indexed.
    robots: { index: false, follow: false },
    // robots: { index: !location.seo.noindex, follow: !location.seo.nofollow },
    openGraph: {
      title: location.seo.ogTitle || title,
      description: location.seo.ogDescription || description,
      url: canonical,
      siteName: "ZF Canada Immigration Consultants",
      type: "website",
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: location.seo.ogTitle || title,
      description: location.seo.ogDescription || description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

export default async function CityLocationPage({ params }: { params: Promise<CityRouteParams> }) {
  const { city } = await params;
  const location = await getLocationBySlug(city);

  if (!location || location.status !== "published") {
    notFound();
  }

  const canonical = location.seo.canonicalUrl || `${siteConfig.siteUrl}/${location.slug}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "LegalService",
        name: `ZF Canada Immigration Consultants — ${location.city}`,
        url: canonical,
        image: `${siteConfig.siteUrl}${BANNER_IMAGE}`,
        areaServed: { "@type": "City", name: location.city },
        address: {
          "@type": "PostalAddress",
          streetAddress: "214-808 Britannia Rd W",
          addressLocality: "Mississauga",
          addressRegion: "Ontario",
          postalCode: "L5V 0A7",
          addressCountry: "CA",
        },
        telephone: "+1-905-858-5589",
        email: "info@zfcanada.com",
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.siteUrl },
          { "@type": "ListItem", position: 2, name: location.city, item: canonical },
        ],
      },
      ...(location.faqs.length
        ? [
            {
              "@type": "FAQPage",
              mainEntity: location.faqs.map((f) => ({
                "@type": "Question",
                name: f.question,
                acceptedAnswer: { "@type": "Answer", text: f.answer },
              })),
            },
          ]
        : []),
    ],
  };

  return (
    <>
      {/* eslint-disable-next-line @next/next/no-script-in-document -- structured data must be inline */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <LocationCityPage location={location} />
    </>
  );
}
