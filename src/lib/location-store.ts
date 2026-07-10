import { getDb } from "./mongodb";
import type { Location, LocationStatus } from "@/types/admin";

async function col() {
  const db = await getDb();
  return db.collection("locations");
}

function generateId(): string {
  return "loc-" + Math.random().toString(36).slice(2, 10);
}

async function generateSlug(city: string, excludeId?: string): Promise<string> {
  const c = await col();
  const base = city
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

function calcSeoScore(loc: Partial<Location>): number {
  let score = 100;
  if (!loc.seo?.metaTitle)       score -= 20;
  if (!loc.seo?.metaDescription) score -= 20;
  if (!loc.seo?.ogImage)         score -= 15;
  if (!loc.introBody || loc.introBody.replace(/<[^>]*>/g, "").trim().length < 200) score -= 15;
  if (loc.seo?.metaTitle && loc.seo.metaTitle.length > 60)              score -= 5;
  if (loc.seo?.metaDescription && loc.seo.metaDescription.length > 160) score -= 5;
  if (loc.seo?.noindex && loc.status === "published")                    score -= 15;
  return Math.max(0, score);
}

export type ListParams = {
  status?: LocationStatus | "all";
  search?: string;
  page?:   number;
  limit?:  number;
  sort?:   "newest" | "oldest" | "updated" | "city";
};

const SORT_MAP: Record<string, Record<string, 1 | -1>> = {
  newest:  { createdAt: -1 },
  oldest:  { createdAt:  1 },
  updated: { updatedAt: -1 },
  city:    { city:        1 },
};

export async function listLocations(params: ListParams = {}) {
  const { status = "all", search = "", page = 1, limit = 50, sort = "city" } = params;
  const c = await col();

  const filter: Record<string, unknown> = {};
  if (status && status !== "all") filter.status = status;
  if (search.trim()) {
    const q = search.trim();
    filter.$or = [
      { city:        { $regex: q, $options: "i" } },
      { regionLabel: { $regex: q, $options: "i" } },
      { slug:        { $regex: q, $options: "i" } },
    ];
  }

  const total      = await c.countDocuments(filter);
  const totalPages = Math.max(1, Math.ceil(total / limit));
  const safePage   = Math.min(Math.max(1, page), totalPages);

  const locations = await c
    .find(filter, { projection: { _id: 0 } })
    .sort(SORT_MAP[sort] ?? { city: 1 })
    .skip((safePage - 1) * limit)
    .limit(limit)
    .toArray() as unknown as Location[];

  return { locations, total, totalPages, page: safePage };
}

export async function getLocationById(id: string): Promise<Location | undefined> {
  const c   = await col();
  const loc = await c.findOne({ id }, { projection: { _id: 0 } });
  return (loc ?? undefined) as Location | undefined;
}

export async function getLocationBySlug(slug: string): Promise<Location | undefined> {
  const c   = await col();
  const loc = await c.findOne({ slug }, { projection: { _id: 0 } });
  return (loc ?? undefined) as Location | undefined;
}

export async function listPublishedSlugs(): Promise<string[]> {
  const c = await col();
  return (await c.distinct("slug", { status: "published" })) as string[];
}

export type CreateInput = Omit<Location, "id" | "slug" | "seoScore" | "createdAt" | "updatedAt" | "publishedAt">;

export async function createLocation(input: CreateInput): Promise<Location> {
  const c    = await col();
  const now  = new Date().toISOString();
  const slug = await generateSlug(input.city);

  const loc: Location = {
    ...input,
    id:          generateId(),
    slug,
    seoScore:    calcSeoScore(input),
    createdAt:   now,
    updatedAt:   now,
    publishedAt: input.status === "published" ? now : null,
  };

  await c.insertOne({ ...loc });
  return loc;
}

export type UpdateInput = Partial<Omit<Location, "id" | "slug" | "createdAt">>;

export async function updateLocation(id: string, input: UpdateInput): Promise<Location | null> {
  const c        = await col();
  const existing = await getLocationById(id);
  if (!existing) return null;

  const now  = new Date().toISOString();
  const slug = input.city && input.city !== existing.city
    ? await generateSlug(input.city, id)
    : existing.slug;

  const publishedAt =
    input.status === "published" && !existing.publishedAt ? now : existing.publishedAt;

  const updated: Location = {
    ...existing,
    ...input,
    slug,
    publishedAt,
    updatedAt: now,
    seoScore:  calcSeoScore({ ...existing, ...input }),
  };

  await c.updateOne({ id }, { $set: updated });
  return updated;
}

export async function deleteLocation(id: string): Promise<boolean> {
  const c      = await col();
  const result = await c.deleteOne({ id });
  return result.deletedCount > 0;
}

export async function getLocationStats() {
  const c       = await col();
  const results = await c
    .aggregate([
      {
        $group: {
          _id:           "$status",
          count:         { $sum: 1 },
          totalSeoScore: { $sum: "$seoScore" },
        },
      },
    ])
    .toArray();

  let total = 0, published = 0, draft = 0, archived = 0, totalSeoScore = 0;
  for (const r of results) {
    const n = r.count as number;
    total += n;
    if (r._id === "published") published = n;
    if (r._id === "draft")     draft     = n;
    if (r._id === "archived")  archived  = n;
    totalSeoScore += r.totalSeoScore as number;
  }

  const avgSeoScore = total ? Math.round(totalSeoScore / total) : 0;
  return { total, published, draft, archived, avgSeoScore };
}
