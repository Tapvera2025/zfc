import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import ServicesPageHeader from "@/components/services/ServicesPageHeader";
import FAQSection from "@/components/home/FAQSection";
import Footer from "@/components/home/Footer";
import MixedHeadingText from "@/components/common/MixedHeadingText";
import { siteConfig } from "@/config/site";
import { estimateReadingTimeFromHtml } from "@/lib/seo-score";
import { getPostBySlug, listPosts } from "@/lib/blog-store";
import type { BlogPost } from "@/types/admin";

const FALLBACK_IMG = "/assets/blog-featured.webp";

// Always render fresh from the database. The blog admin doesn't call
// revalidatePath() on save/publish/delete (unlike the locations editor), so
// any ISR/route caching here would mean edits silently not showing up on
// the live site until the cache expires. This matches the previous
// client-fetched behavior exactly (fresh on every request) while finally
// giving this route real server-rendered metadata — see generateMetadata
// below, which is the whole reason this page moved from a client component
// to a server component: a client component can't export generateMetadata,
// which meant per-post title/description/canonical/robots (including the
// noindex/nofollow admin toggle) never actually reached the page's <head>.
export const dynamic = "force-dynamic";

type Params = { slug: string };

async function loadPost(slug: string): Promise<BlogPost | null> {
  try {
    const post = await getPostBySlug(slug);
    if (!post || post.status !== "published") return null;
    return post;
  } catch {
    return null;
  }
}

export async function generateMetadata(
  { params }: { params: Promise<Params> }
): Promise<Metadata> {
  const { slug } = await params;
  const post = await loadPost(slug);
  if (!post) return {};

  const title = post.seo.metaTitle || post.title;
  const description = post.seo.metaDescription || post.excerpt;
  const canonical = post.seo.canonicalUrl || `${siteConfig.siteUrl}/blog/${post.slug}`;
  const ogImage = post.seo.ogImage || post.featuredImage || undefined;

  return {
    title,
    description,
    alternates: { canonical },
    robots: { index: !post.seo.noindex, follow: !post.seo.nofollow },
    openGraph: {
      title: post.seo.ogTitle || title,
      description: post.seo.ogDescription || description,
      url: canonical,
      siteName: "ZF Canada Immigration Consultants",
      type: "article",
      ...(ogImage ? { images: [{ url: ogImage }] } : {}),
    },
    twitter: {
      card: "summary_large_image",
      title: post.seo.ogTitle || title,
      description: post.seo.ogDescription || description,
      ...(ogImage ? { images: [ogImage] } : {}),
    },
  };
}

// This runs both on the server (generating the initial HTML — see
// `dynamic = "force-dynamic"` above) and again in the browser during
// hydration. toLocaleDateString() without an explicit timeZone uses
// whatever local timezone the *runtime* is in, which differs between the
// server (container, usually UTC) and each visitor's browser — so a post
// published close to midnight UTC could render as one calendar day during
// SSR and the next (or previous) day on the client, a text mismatch React
// flags as a hydration error. Pinning timeZone: "UTC" makes the output
// identical everywhere, since publishedAt/createdAt are stored as UTC ISO
// strings.
function formatDate(iso: string | null) {
  if (!iso) return "";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  });
}

function CalendarIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
      <line x1="16" y1="2" x2="16" y2="6" />
      <line x1="8" y1="2" x2="8" y2="6" />
      <line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}

function PersonIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
      <circle cx="12" cy="7" r="4" />
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  );
}

// Article + Breadcrumb structured data, now built and inlined server-side
// (previously injected client-side after the post loaded — this is the
// correct, crawler-independent version of the same script tag). No
// FAQPage schema — blog posts don't have structured Q&A pairs the way
// location pages do, and fabricating one from freeform content risks
// invalid structured data.
function buildJsonLd(post: BlogPost) {
  const canonical = post.seo.canonicalUrl || `${siteConfig.siteUrl}/blog/${post.slug}`;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Article",
        headline: post.title,
        description: post.excerpt || undefined,
        image: post.featuredImage ? [post.featuredImage] : undefined,
        author: { "@type": "Person", name: post.author },
        publisher: { "@type": "Organization", name: "ZF Canada Immigration Consultants" },
        datePublished: post.publishedAt ?? post.createdAt,
        dateModified: post.updatedAt || post.publishedAt || post.createdAt,
        mainEntityOfPage: { "@type": "WebPage", "@id": canonical },
        articleSection: post.category || undefined,
        keywords: post.tags.length ? post.tags.join(", ") : undefined,
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: siteConfig.siteUrl },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${siteConfig.siteUrl}/blog` },
          { "@type": "ListItem", position: 3, name: post.title, item: canonical },
        ],
      },
    ],
  };
}

export default async function BlogPostPage({ params }: { params: Promise<Params> }) {
  const { slug } = await params;
  const post = await loadPost(slug);

  let recentPosts: Awaited<ReturnType<typeof listPosts>>["posts"] = [];
  if (post) {
    try {
      recentPosts = (await listPosts({ status: "published", limit: 5, sort: "newest" })).posts
        .filter((p) => p.slug !== slug)
        .slice(0, 4);
    } catch {
      // non-critical — page still renders without sidebar posts
    }
  }

  return (
    <div className="zfc-services-page">
      <ServicesPageHeader activePage="Blog" />

      <div className="zfc-about-hero-wrap zfc-blog-hero-wrap">
        <section className="zfc-about-hero zfc-blog-hero" aria-label="Blog article hero">
          <div className="zfc-about-hero__bg" aria-hidden="true">
            <Image
              src="/assets/zfc-passport-flight-banner.webp"
              alt=""
              fill
              sizes="100vw"
              className="object-cover object-center"
              priority
            />
          </div>
          <div className="zfc-about-hero__content">
            <h1 className="zfc-about-hero__title zfc-heading-balanced">
              <MixedHeadingText text="Blog & Articles" boldPhrases={["Articles"]} />
            </h1>
            <nav className="zfc-about-hero__breadcrumb" aria-label="Breadcrumb">
              <Link href="/" className="zfc-about-hero__breadcrumb-link">Home</Link>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polyline points="9 18 15 12 9 6" />
              </svg>
              <Link href="/blog" className="zfc-about-hero__breadcrumb-link">Blog</Link>
            </nav>
          </div>
        </section>
      </div>

      {!post ? (
        <div className="blog-single-notfound">
          <p style={{ fontSize: "3rem" }}>📄</p>
          <p style={{ marginTop: "12px", fontWeight: 600, color: "#555" }}>Article not found</p>
          <Link href="/blog" className="blog-single-back-btn" style={{ marginTop: "20px", display: "inline-block" }}>
            ← Back to Blog
          </Link>
        </div>
      ) : (
        <div className="blog-single-layout">
          {/* eslint-disable-next-line @next/next/no-script-in-document -- structured data must be inline */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(buildJsonLd(post)) }}
          />

          <article className="blog-single-article">
            {post.featuredImage && (
              <div className="blog-single-featured-img">
                <img
                  src={post.featuredImage}
                  alt={post.featuredImageAlt || post.title}
                />
              </div>
            )}

            <div className="blog-single-meta">
              {post.category && (
                <span className="blog-single-badge">{post.category}</span>
              )}
              <span className="blog-single-meta-item">
                <PersonIcon /> {post.author}
              </span>
              <span className="blog-single-meta-item">
                <CalendarIcon /> {formatDate(post.publishedAt ?? post.createdAt)}
              </span>
              <span className="blog-single-meta-item">
                <ClockIcon /> {estimateReadingTimeFromHtml(post.content)} min read
              </span>
            </div>

            <h1 className="blog-single-title">{post.title}</h1>

            {post.excerpt && (
              <p className="blog-single-excerpt">{post.excerpt}</p>
            )}

            <div
              className="blog-single-content"
              dangerouslySetInnerHTML={{ __html: post.content }}
            />

            {post.tags.length > 0 && (
              <div className="blog-single-tags">
                <span className="blog-single-tags-label">Tags:</span>
                {post.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/blog?tag=${encodeURIComponent(tag)}`}
                    className="blog-single-tag"
                  >
                    {tag}
                  </Link>
                ))}
              </div>
            )}

            <div className="blog-single-footer">
              <Link href="/blog" className="blog-single-back-btn">
                ← Back to Blog
              </Link>
            </div>
          </article>

          <aside className="blog-single-sidebar">
            {recentPosts.length > 0 && (
              <div className="blog-sidebar__widget">
                <h3 className="blog-sidebar__heading">Recent Posts</h3>
                <ul className="blog-sidebar__recent">
                  {recentPosts.map((p) => (
                    <li key={p.id}>
                      <Link href={`/blog/${p.slug}`} className="blog-sidebar__recent-item">
                        <div className="blog-sidebar__recent-thumb">
                          <img
                            src={p.featuredImage ?? FALLBACK_IMG}
                            alt={p.title}
                            loading="lazy"
                          />
                        </div>
                        <div className="blog-sidebar__recent-info">
                          <span className="blog-sidebar__recent-title">{p.title}</span>
                          <p className="blog-sidebar__recent-date">
                            {formatDate(p.publishedAt ?? p.createdAt)}
                          </p>
                        </div>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </aside>
        </div>
      )}

      <FAQSection />
      <Footer />
    </div>
  );
}
