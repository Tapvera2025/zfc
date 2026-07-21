// ─── Blog ────────────────────────────────────────────────────────────────────

export type BlogStatus = "draft" | "published" | "archived";

export interface BlogSEO {
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  keywords: string[];
  // Secondary/supporting keywords — the field above (`keywords`) doubles as
  // this list. `focusKeyword` is the single primary keyword the post targets,
  // used by the Keyword Optimization SEO check (placement in title/H1/first
  // & last paragraph/one H2/meta description/URL).
  focusKeyword: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string | null;
  noindex: boolean;
  nofollow: boolean;
}

// Real (not simulated) Core Web Vitals lab data from Google PageSpeed
// Insights, fetched on-demand for published posts (see src/lib/pagespeed.ts
// and POST /api/blog/[id]/pagespeed) — null until the publisher runs the
// check at least once.
export interface CoreWebVitalsData {
  lcp: number | null;              // Largest Contentful Paint, seconds
  cls: number | null;              // Cumulative Layout Shift, unitless
  inp: number | null;              // Interaction to Next Paint (or TBT fallback), ms
  performanceScore: number | null; // Lighthouse performance score, 0-100
  checkedAt: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  author: string;
  excerpt: string;
  content: string;
  featuredImage: string | null;
  featuredImageAlt: string;
  category: string;
  tags: string[];
  status: BlogStatus;
  views: number;
  seoScore: number;
  seo: BlogSEO;
  coreWebVitals: CoreWebVitalsData | null;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

// ─── Locations ────────────────────────────────────────────────────────────────

export type LocationStatus = "draft" | "published" | "archived";

export interface LocationSEO {
  metaTitle: string;
  metaDescription: string;
  canonicalUrl: string;
  keywords: string[];
  ogTitle: string;
  ogDescription: string;
  ogImage: string | null;
  noindex: boolean;
  nofollow: boolean;
}

export interface LocationFAQ {
  question: string;
  answer: string;
}

export interface Location {
  id: string;
  slug: string;
  city: string;
  regionLabel: string;
  status: LocationStatus;
  heroHeading: string;
  introBody: string;
  mapQuery: string;
  faqHeading: string;
  faqs: LocationFAQ[];
  relatedServiceSlugs: string[];
  seoScore: number;
  seo: LocationSEO;
  createdAt: string;
  updatedAt: string;
  publishedAt: string | null;
}

// ─── Redirects ────────────────────────────────────────────────────────────────
// Replaces the WordPress "Redirection" plugin: old URLs from the previous
// WordPress site (e.g. /misrepresentation/) get mapped to their equivalent
// page on this site (e.g. /services/refused-applications) so search engines
// don't keep sending traffic — and their existing rankings/link equity — to
// a 404. See src/proxy.ts for where these actually get applied.

export type RedirectType = "301" | "302";
export type RedirectStatus = "active" | "inactive";

export interface RedirectRule {
  id: string;
  /** Normalized incoming path, e.g. "/misrepresentation" — see normalizePath() in redirect-store.ts */
  fromPath: string;
  /** Destination — an internal path ("/services/refused-applications") or a full external URL */
  toPath: string;
  /** 301 = permanent (default, matches the old WP plugin's behavior — search engines transfer ranking to the new URL). 302 = temporary. */
  type: RedirectType;
  status: RedirectStatus;
  notes: string;
  hitCount: number;
  lastHitAt: string | null;
  createdAt: string;
  updatedAt: string;
}

// ─── Form Submissions ─────────────────────────────────────────────────────────

export type SubmissionStatus = "new" | "read" | "archived";

export interface FormSubmission {
  id: string;
  formType: string;
  sourcePage: string;
  name: string;
  email: string;
  phone: string;
  organization: string;
  subject: string;
  message: string;
  status: SubmissionStatus;
  internalNote: string;
  metadata: {
    browser: string;
    device: string;
    ip: string;
  };
  createdAt: string;
  updatedAt: string;
}

// ─── SEO ─────────────────────────────────────────────────────────────────────

export type SEOItemType = "blog" | "page" | "location";

export interface SEOIssue {
  type: string;
  severity: "high" | "medium" | "low";
  message: string;
}

export interface SEOItem {
  id: string;
  title: string;
  url: string;
  type: SEOItemType;
  status: "published" | "draft";
  score: number;
  issues: SEOIssue[];
  updatedAt: string;
}

// ─── Activity Feed ────────────────────────────────────────────────────────────

export type ActivityType = "blog_edit" | "blog_publish" | "submission" | "seo_warning";

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  description: string;
  timestamp: string;
}

// ─── Admin User ───────────────────────────────────────────────────────────────

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: "admin" | "editor";
  active: boolean;
}
