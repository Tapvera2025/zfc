import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import { listLocations } from "@/lib/location-store";
import { listPosts } from "@/lib/blog-store";

export const dynamic = "force-dynamic";

const STATIC_ROUTES: { path: string; priority: number; changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"] }[] = [
  { path: "",                                     priority: 1.0, changeFrequency: "weekly"  },
  { path: "/about",                                priority: 0.8, changeFrequency: "monthly" },
  { path: "/services",                             priority: 0.9, changeFrequency: "monthly" },
  { path: "/services/permanent-residency",         priority: 0.8, changeFrequency: "monthly" },
  { path: "/services/sponsorship",                 priority: 0.8, changeFrequency: "monthly" },
  { path: "/services/temporary-residence",         priority: 0.8, changeFrequency: "monthly" },
  { path: "/services/refugee-claim",               priority: 0.8, changeFrequency: "monthly" },
  { path: "/services/irb-hearings",                priority: 0.8, changeFrequency: "monthly" },
  { path: "/services/refused-applications",        priority: 0.8, changeFrequency: "monthly" },
  { path: "/services/humanitarian-compassionate",  priority: 0.8, changeFrequency: "monthly" },
  { path: "/services/inadmissibility",             priority: 0.8, changeFrequency: "monthly" },
  { path: "/services/misrepresentation",           priority: 0.8, changeFrequency: "monthly" },
  { path: "/services/pr-card-citizenship",         priority: 0.8, changeFrequency: "monthly" },
  { path: "/our-client",                           priority: 0.6, changeFrequency: "monthly" },
  { path: "/contact",                              priority: 0.7, changeFrequency: "yearly"  },
  { path: "/free-assessment",                      priority: 0.7, changeFrequency: "yearly"  },
  { path: "/book-consultation",                    priority: 0.7, changeFrequency: "yearly"  },
  { path: "/privacy-policy",                       priority: 0.3, changeFrequency: "yearly"  },
  { path: "/blog",                                 priority: 0.7, changeFrequency: "weekly"  },
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteConfig.siteUrl;
  const now  = new Date();

  const staticEntries: MetadataRoute.Sitemap = STATIC_ROUTES.map((r) => ({
    url: `${base}${r.path}`,
    lastModified: now,
    changeFrequency: r.changeFrequency,
    priority: r.priority,
  }));

  let locationEntries: MetadataRoute.Sitemap = [];
  let blogEntries: MetadataRoute.Sitemap = [];

  try {
    const [{ locations }, { posts }] = await Promise.all([
      listLocations({ status: "published", limit: 500 }),
      listPosts({ status: "published", limit: 1000 }),
    ]);

    locationEntries = locations
      .filter((loc) => !loc.seo.noindex)
      .map((loc) => ({
        url: `${base}/${loc.slug}`,
        lastModified: new Date(loc.updatedAt),
        changeFrequency: "monthly" as const,
        priority: 0.7,
      }));

    blogEntries = posts
      .filter((post) => !post.seo.noindex)
      .map((post) => ({
        url: `${base}/blog/${post.slug}`,
        lastModified: new Date(post.updatedAt),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      }));
  } catch (err) {
    console.error("Sitemap: failed to fetch dynamic entries from DB", err);
  }

  return [...staticEntries, ...locationEntries, ...blogEntries];
}
