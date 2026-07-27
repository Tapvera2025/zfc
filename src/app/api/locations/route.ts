import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { listLocations, createLocation } from "@/lib/location-store";
import { requireAdmin } from "@/lib/auth";
import type { LocationStatus } from "@/types/admin";

// Unlike /api/blog, the public /locations page renders server-side via
// listLocations() directly (see src/app/locations/page.tsx) — nothing
// public-facing calls this route. It's only used by the admin locations
// list, so the whole endpoint (not just status-filtering) is admin-only.
export async function GET(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { searchParams } = req.nextUrl;

  const status = (searchParams.get("status") ?? "all") as LocationStatus | "all";
  const search = searchParams.get("search")  ?? "";
  const sort   = (searchParams.get("sort")   ?? "city") as "newest" | "oldest" | "updated" | "city";
  const page   = Math.max(1, parseInt(searchParams.get("page")  ?? "1",  10));
  const limit  = Math.min(200, Math.max(1, parseInt(searchParams.get("limit") ?? "50", 10)));

  const result = await listLocations({ status, search, page, limit, sort });
  return NextResponse.json({ success: true, data: result });
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await req.json();

    const { city, regionLabel, heroHeading, introBody, mapQuery,
            faqHeading, faqs, relatedServiceSlugs, status, seo } = body;

    if (!city?.trim())      return NextResponse.json({ success: false, message: "City is required" },      { status: 400 });
    if (!introBody?.trim()) return NextResponse.json({ success: false, message: "Intro content is required" }, { status: 400 });

    const location = await createLocation({
      city:                 city.trim(),
      regionLabel:          regionLabel?.trim() || `${city.trim()}, Ontario`,
      heroHeading:          heroHeading?.trim() || `Immigration Consultant ${city.trim()}`,
      introBody,
      mapQuery:             mapQuery?.trim() || `${regionLabel?.trim() || `${city.trim()}, Ontario`}, Canada`,
      faqHeading:           faqHeading?.trim() || "Frequently Asked Questions",
      faqs:                 Array.isArray(faqs) ? faqs : [],
      relatedServiceSlugs:  Array.isArray(relatedServiceSlugs) ? relatedServiceSlugs : [],
      status:               status ?? "draft",
      seo: {
        metaTitle:       seo?.metaTitle       ?? "",
        metaDescription: seo?.metaDescription ?? "",
        canonicalUrl:    seo?.canonicalUrl    ?? "",
        keywords:        Array.isArray(seo?.keywords) ? seo.keywords : [],
        ogTitle:         seo?.ogTitle         ?? "",
        ogDescription:   seo?.ogDescription   ?? "",
        ogImage:         seo?.ogImage         ?? null,
        noindex:         seo?.noindex         ?? false,
        nofollow:        seo?.nofollow        ?? false,
      },
    });

    // New location may be created already-published — refresh the homepage's
    // service-areas list and sitemap so it's discoverable immediately.
    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ success: true, data: { location } }, { status: 201 });
  } catch {
    return NextResponse.json({ success: false, message: "Invalid request body" }, { status: 400 });
  }
}
