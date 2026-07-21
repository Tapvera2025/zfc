import { getDb } from "./mongodb";
import type { BlogPost, BlogStatus, CoreWebVitalsData } from "@/types/admin";
import { scoreBlogPost, type OtherPostRef } from "./seo-score";
import { siteConfig } from "@/config/site";

async function col() {
  const db = await getDb();
  return db.collection("blog_posts");
}

function generateId(): string {
  return "post-" + Math.random().toString(36).slice(2, 10);
}

async function generateSlug(title: string, excludeId?: string): Promise<string> {
  const c = await col();
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

  const existingFilter = excludeId ? { id: { $ne: excludeId } } : {};
  const existingSlugs = (await c.distinct("slug", existingFilter)) as string[];

  if (!existingSlugs.includes(base)) return base;
  let i = 2;
  while (existingSlugs.includes(`${base}-${i}`)) i++;
  return `${base}-${i}`;
}

// Real, 11-category weighted SEO score (see src/lib/seo-score.ts for the
// full engine — this just adapts a post doc into its input shape and fetches
// sibling posts for the uniqueness/orphan checks). Replaces the old flat
// boolean-penalty formula that only looked at 6 fields.
async function calcSeoScore(post: Partial<BlogPost>, excludeId?: string): Promise<number> {
  const c = await col();
  const filter = excludeId ? { id: { $ne: excludeId } } : {};
  const others = (await c
    .find(filter, { projection: { _id: 0, slug: 1, seo: 1, content: 1 } })
    .limit(500)
    .toArray()) as unknown as { slug: string; seo: BlogPost["seo"]; content: string }[];

  const otherPosts: OtherPostRef[] = others.map((p) => ({
    slug: p.slug,
    metaTitle: p.seo?.metaTitle ?? "",
    metaDescription: p.seo?.metaDescription ?? "",
    contentHtml: p.content ?? "",
  }));

  const result = scoreBlogPost({
    title: post.title ?? "",
    slug: post.slug ?? "",
    author: post.author ?? "",
    excerpt: post.excerpt ?? "",
    contentHtml: post.content ?? "",
    featuredImage: post.featuredImage ?? null,
    featuredImageAlt: post.featuredImageAlt ?? "",
    category: post.category ?? "",
    tags: post.tags ?? [],
    status: post.status ?? "draft",
    focusKeyword: post.seo?.focusKeyword ?? "",
    secondaryKeywords: post.seo?.keywords ?? [],
    seo: {
      metaTitle: post.seo?.metaTitle ?? "",
      metaDescription: post.seo?.metaDescription ?? "",
      canonicalUrl: post.seo?.canonicalUrl ?? "",
      ogTitle: post.seo?.ogTitle ?? "",
      ogDescription: post.seo?.ogDescription ?? "",
      ogImage: post.seo?.ogImage ?? null,
      noindex: post.seo?.noindex ?? false,
      nofollow: post.seo?.nofollow ?? false,
    },
    siteUrl: siteConfig.siteUrl,
    otherPosts,
    coreWebVitals: post.coreWebVitals ?? null,
  });

  return result.overall;
}

export type ListParams = {
  status?:   BlogStatus | "all";
  search?:   string;
  category?: string;
  page?:     number;
  limit?:    number;
  sort?:     "newest" | "oldest" | "updated" | "views";
};

const SORT_MAP: Record<string, Record<string, 1 | -1>> = {
  newest:  { createdAt: -1 },
  oldest:  { createdAt:  1 },
  updated: { updatedAt: -1 },
  views:   { views:     -1 },
};

export async function listPosts(params: ListParams = {}) {
  const { status = "all", search = "", category = "", page = 1, limit = 20, sort = "newest" } = params;
  const c = await col();

  const filter: Record<string, unknown> = {};
  if (status && status !== "all") filter.status = status;
  if (category) filter.category = { $regex: new RegExp(`^${category}$`, "i") };
  if (search.trim()) {
    const q = search.trim();
    filter.$or = [
      { title:    { $regex: q, $options: "i" } },
      { author:   { $regex: q, $options: "i" } },
      { category: { $regex: q, $options: "i" } },
      { tags:     { $regex: q, $options: "i" } },
    ];
  }

  const total      = await c.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage   = Math.min(Math.max(1, page), totalPages);

  const posts = await c
    .find(filter, { projection: { _id: 0 } })
    .sort(SORT_MAP[sort] ?? { createdAt: -1 })
    .skip((safePage - 1) * limit)
    .limit(limit)
    .toArray() as unknown as BlogPost[];

  return { posts, total, totalPages, page: safePage };
}

export async function getPostById(id: string): Promise<BlogPost | undefined> {
  const c = await col();
  const post = await c.findOne({ id }, { projection: { _id: 0 } });
  return (post ?? undefined) as BlogPost | undefined;
}

export async function getPostBySlug(slug: string): Promise<BlogPost | undefined> {
  const c = await col();
  const post = await c.findOne({ slug }, { projection: { _id: 0 } });
  return (post ?? undefined) as BlogPost | undefined;
}

// publishedAt is omitted from the base type then re-added as optional: callers
// can leave it out entirely (draft) or pass an explicit value (backdating an
// import, or a custom publish date set in the editor — see createPost/
// updatePost below for the fallback rules when it's left unset).
export type CreateInput = Omit<BlogPost, "id" | "slug" | "views" | "seoScore" | "coreWebVitals" | "createdAt" | "updatedAt" | "publishedAt"> & {
  publishedAt?: string | null;
};

export async function createPost(input: CreateInput): Promise<BlogPost> {
  const c = await col();
  const now  = new Date().toISOString();
  const slug = await generateSlug(input.title);
  const { publishedAt: publishedAtInput, ...rest } = input;

  const post: BlogPost = {
    ...rest,
    id:            generateId(),
    slug,
    views:         0,
    seoScore:      await calcSeoScore({ ...input, slug }),
    coreWebVitals: null,
    createdAt:     now,
    updatedAt:     now,
    // Explicit value (e.g. a backdated publish date set in the editor) wins.
    // Otherwise: auto-stamp "now" the moment a post is first published.
    publishedAt: publishedAtInput || (input.status === "published" ? now : null),
  };

  await c.insertOne({ ...post });
  return post;
}

export type UpdateInput = Partial<Omit<BlogPost, "id" | "slug" | "views" | "createdAt">>;

export async function updatePost(id: string, input: UpdateInput): Promise<BlogPost | null> {
  const c        = await col();
  const existing = await getPostById(id);
  if (!existing) return null;

  const now  = new Date().toISOString();
  const slug = input.title && input.title !== existing.title
    ? await generateSlug(input.title, id)
    : existing.slug;

  // Same precedence as createPost: an explicit publishedAt (user edited the
  // date in the editor) always wins. Otherwise keep the existing value, or
  // auto-stamp "now" the first time a draft flips to published.
  const publishedAt = input.publishedAt
    ? input.publishedAt
    : input.status === "published" && !existing.publishedAt
      ? now
      : existing.publishedAt;

  const merged = { ...existing, ...input, slug };

  const updated: BlogPost = {
    ...merged,
    publishedAt,
    updatedAt: now,
    seoScore:  await calcSeoScore(merged, id),
  };

  await c.updateOne({ id }, { $set: updated });
  return updated;
}

export async function deletePost(id: string): Promise<boolean> {
  const c      = await col();
  const result = await c.deleteOne({ id });
  return result.deletedCount > 0;
}

/** Persists a fresh Core Web Vitals reading from Google PageSpeed Insights
 *  (see src/lib/pagespeed.ts + POST /api/blog/[id]/pagespeed). Deliberately
 *  a narrow $set rather than routing through updatePost() — this shouldn't
 *  bump updatedAt/slug or trigger a full re-score cascade on its own; the
 *  new coreWebVitals value simply feeds into the Technical SEO check next
 *  time the score is computed. */
export async function updateCoreWebVitals(id: string, data: CoreWebVitalsData): Promise<void> {
  const c = await col();
  await c.updateOne({ id }, { $set: { coreWebVitals: data } });
}

export async function getStats() {
  const c       = await col();
  const results = await c
    .aggregate([
      {
        $group: {
          _id:           "$status",
          count:         { $sum: 1 },
          totalSeoScore: { $sum: "$seoScore" },
          categories:    { $addToSet: "$category" },
        },
      },
    ])
    .toArray();

  let total = 0, published = 0, draft = 0, archived = 0, totalSeoScore = 0;
  const categorySet = new Set<string>();

  for (const r of results) {
    const n = r.count as number;
    total += n;
    if (r._id === "published") published = n;
    if (r._id === "draft")     draft     = n;
    if (r._id === "archived")  archived  = n;
    totalSeoScore += r.totalSeoScore as number;
    (r.categories as string[]).forEach((cat) => categorySet.add(cat));
  }

  const avgSeoScore = total ? Math.round(totalSeoScore / total) : 0;
  return { total, published, draft, archived, avgSeoScore, categories: [...categorySet] };
}
