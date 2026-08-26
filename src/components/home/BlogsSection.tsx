import Image from "next/image";
import Link from "next/link";
import MixedHeadingText from "@/components/common/MixedHeadingText";
import { listPosts } from "@/lib/blog-store";

const FALLBACK_IMG = "/assets/blog-featured.webp";

// Matches the section's original "27 AUGUST, 2026" style exactly (day,
// full month name upper-cased, comma, year) but built from the real post
// date. Pinned to UTC so it renders the same regardless of which
// timezone the server happens to be running in — see the same fix on
// src/app/blog/[slug]/page.tsx.
function formatDate(iso: string | null): string {
  if (!iso) return "";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  const day = d.getUTCDate();
  const month = d.toLocaleDateString("en-US", { month: "long", timeZone: "UTC" }).toUpperCase();
  return `${day} ${month}, ${d.getUTCFullYear()}`;
}

const PersonIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    <circle cx="12" cy="7" r="4" stroke="currentColor" strokeWidth="2"/>
  </svg>
);

const CalendarIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true">
    <rect x="3" y="4" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
    <path d="M16 2v4M8 2v4M3 10h18" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
  </svg>
);

// Async Server Component — fetches real published posts directly from
// the store (same pattern as locations/page.tsx and blog/[slug]/page.tsx),
// no client fetch needed. Used on the homepage and the /locations page.
// 1 featured + up to 3 small = 4 total; previously this whole section was
// hardcoded dummy content that never reflected what was actually
// published.
export default async function BlogsSection() {
  let posts: Awaited<ReturnType<typeof listPosts>>["posts"] = [];
  try {
    ({ posts } = await listPosts({ status: "published", sort: "newest", limit: 4 }));
  } catch {
    return null;
  }

  // Nothing published yet — hide the section rather than show an empty
  // "featured post" with nothing behind it.
  if (posts.length === 0) return null;

  const [featured, ...rest] = posts;

  return (
    <section className="zfc-blogs" aria-label="Weekly best blogs">
      {/* Header row */}
      <div className="zfc-blogs__header">
        <div className="zfc-blogs__title-group">
          <h2 className="zfc-blogs__heading zfc-heading-balanced">
            <MixedHeadingText text="Weekly Best Blogs" boldPhrases={["Best Blogs"]} />
          </h2>
          <div className="zfc-blogs__underline" aria-hidden="true" />
        </div>
        <Link href="/blog" className="zfc-blogs__view-all">
          VIEW ALL
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <path d="M7 17L17 7M17 7H7M17 7v10" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </Link>
      </div>

      {/* Divider */}
      <div className="zfc-blogs__divider" aria-hidden="true" />

      {/* Two-column layout */}
      <div className="zfc-blogs__body">

        {/* Left — large featured post (most recently published) */}
        <Link href={`/blog/${featured.slug}`} className="zfc-blogs__featured">
          <div className="zfc-blogs__featured-img">
            <Image
              src={featured.featuredImage ?? FALLBACK_IMG}
              alt={featured.featuredImageAlt || featured.title}
              fill
              sizes="(max-width: 900px) 100vw, 50vw"
              className="object-cover object-center"
            />
            {/* Dark gradient overlay */}
            <div className="zfc-blogs__featured-overlay" aria-hidden="true" />
            {/* Content overlaid on image */}
            <div className="zfc-blogs__featured-content">
              <span className="zfc-blogs__badge">NEW</span>
              <h3 className="zfc-blogs__featured-title">
                {featured.title}
              </h3>
              <div className="zfc-blogs__meta zfc-blogs__meta--light">
                <span className="zfc-blogs__meta-item">
                  <PersonIcon /> BY {featured.author.toUpperCase()}
                </span>
                <span className="zfc-blogs__meta-item">
                  <CalendarIcon /> {formatDate(featured.publishedAt ?? featured.createdAt)}
                </span>
              </div>
            </div>
          </div>
        </Link>

        {/* Right — remaining recent posts (up to 3) */}
        <div className="zfc-blogs__list">
          {rest.map((post) => (
            <Link key={post.id} href={`/blog/${post.slug}`} className="zfc-blogs__post">
              <div className="zfc-blogs__post-thumb">
                <Image
                  src={post.featuredImage ?? FALLBACK_IMG}
                  alt={post.featuredImageAlt || post.title}
                  fill
                  sizes="180px"
                  className="object-cover object-center"
                />
              </div>
              <div className="zfc-blogs__post-content">
                <span className="zfc-blogs__badge">NEW</span>
                <h3 className="zfc-blogs__post-title">{post.title}</h3>
                <div className="zfc-blogs__meta">
                  <span className="zfc-blogs__meta-item">
                    <PersonIcon /> BY {post.author.toUpperCase()}
                  </span>
                  <span className="zfc-blogs__meta-item">
                    <CalendarIcon /> {formatDate(post.publishedAt ?? post.createdAt)}
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>

      </div>
    </section>
  );
}
