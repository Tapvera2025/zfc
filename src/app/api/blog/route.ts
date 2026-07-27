import { NextRequest, NextResponse } from "next/server";
import { listPosts, createPost } from "@/lib/blog-store";
import { getAdminSession, requireAdmin } from "@/lib/auth";
import type { BlogStatus } from "@/types/admin";

// Public (the /blog listing page fetches this client-side with no
// session cookie) — but that means "status" is a client-controlled query
// param that used to be trusted as-is, defaulting to "all" when omitted.
// That let anyone fetch unpublished drafts straight from this endpoint
// (e.g. GET /api/blog with no params, or ?status=draft) without logging
// in. Only an authenticated admin may request anything other than
// "published"; everyone else gets published-only regardless of what they
// ask for.
export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;
  const isAdmin = await getAdminSession();

  const requestedStatus = (searchParams.get("status") ?? "all") as BlogStatus | "all";
  const status   = isAdmin ? requestedStatus : "published";
  const search   = searchParams.get("search")    ?? "";
  const category = searchParams.get("category")  ?? "";
  const sort     = (searchParams.get("sort") ?? "newest") as "newest" | "oldest" | "updated" | "views";
  const page     = Math.max(1, parseInt(searchParams.get("page")  ?? "1",  10));
  const limit    = Math.min(100, Math.max(1, parseInt(searchParams.get("limit") ?? "20", 10)));

  const result = await listPosts({ status, search, category, page, limit, sort });
  return NextResponse.json({ success: true, data: result });
}

export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  // Parsing the JSON body is the only step that should ever produce
  // "Invalid request body" — previously this whole handler (including the
  // DB write below) shared one catch block, so a Mongo error, a bad env var,
  // or a bug in the SEO scorer all got misreported as a body-parsing problem,
  // with nothing logged server-side to tell them apart.
  let body: { [key: string]: any }; // eslint-disable-line @typescript-eslint/no-explicit-any
  try {
    body = await req.json();
  } catch (err) {
    console.error("[POST /api/blog] Malformed JSON body:", err);
    return NextResponse.json({ success: false, message: "Invalid request body — expected JSON." }, { status: 400 });
  }

  const { title, author, excerpt, content, featuredImage, featuredImageAlt,
          category, tags, status, publishedAt, seo } = body;

  if (!title?.trim())   return NextResponse.json({ success: false, message: "Title is required" },   { status: 400 });
  if (!author?.trim())  return NextResponse.json({ success: false, message: "Author is required" },  { status: 400 });
  if (!excerpt?.trim()) return NextResponse.json({ success: false, message: "Excerpt is required" }, { status: 400 });
  if (!content?.trim()) return NextResponse.json({ success: false, message: "Content is required" }, { status: 400 });

  try {
    const post = await createPost({
      title:            title.trim(),
      author:           author.trim(),
      excerpt:          excerpt.trim(),
      content,
      featuredImage:    featuredImage    ?? null,
      featuredImageAlt: featuredImageAlt ?? "",
      category:         category?.trim() || "General",
      tags:             Array.isArray(tags) ? tags : [],
      status:           status ?? "draft",
      publishedAt:      publishedAt ?? null,
      seo: {
        metaTitle:       seo?.metaTitle       ?? "",
        metaDescription: seo?.metaDescription ?? "",
        canonicalUrl:    seo?.canonicalUrl    ?? "",
        keywords:        Array.isArray(seo?.keywords) ? seo.keywords : [],
        focusKeyword:    seo?.focusKeyword    ?? "",
        ogTitle:         seo?.ogTitle         ?? "",
        ogDescription:   seo?.ogDescription   ?? "",
        ogImage:         seo?.ogImage         ?? null,
        noindex:         seo?.noindex         ?? false,
        nofollow:        seo?.nofollow        ?? false,
      },
    });

    return NextResponse.json({ success: true, data: { post } }, { status: 201 });
  } catch (err) {
    // This is the branch that was previously invisible: a real failure
    // (DB connection, Mongo validation, SEO scorer bug, etc.) surfacing as
    // the misleading "Invalid request body". Now it's logged with a full
    // stack trace and the real message goes back to the admin UI.
    console.error("[POST /api/blog] Failed to create post:", err);
    const detail = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ success: false, message: `Failed to save post: ${detail}` }, { status: 500 });
  }
}
