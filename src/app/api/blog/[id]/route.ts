import { NextRequest, NextResponse } from "next/server";
import { getPostById, updatePost, deletePost } from "@/lib/blog-store";
import { requireAdmin } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

// Unlike GET /api/blog (public, filtered to published), this returns a
// post regardless of status — it's what the admin editor loads into the
// form, drafts included — so it's admin-only, not status-filtered.
export async function GET(_req: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;
  const post   = await getPostById(id);
  if (!post) return NextResponse.json({ success: false, message: "Post not found" }, { status: 404 });
  return NextResponse.json({ success: true, data: { post } });
}

export async function PUT(req: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;

  if (!(await getPostById(id))) {
    return NextResponse.json({ success: false, message: "Post not found" }, { status: 404 });
  }

  // See POST /api/blog for why JSON parsing and the DB write below get
  // separate try/catch blocks: sharing one meant any downstream failure
  // (Mongo error, bad data, etc.) was misreported as a bad request body,
  // and nothing was logged server-side to tell the two apart.
  let body: { [key: string]: any }; // eslint-disable-line @typescript-eslint/no-explicit-any
  try {
    body = await req.json();
  } catch (err) {
    console.error(`[PUT /api/blog/${id}] Malformed JSON body:`, err);
    return NextResponse.json({ success: false, message: "Invalid request body — expected JSON." }, { status: 400 });
  }

  if (body.seo?.keywords && typeof body.seo.keywords === "string") {
    body.seo.keywords = body.seo.keywords
      .split(",")
      .map((k: string) => k.trim())
      .filter(Boolean);
  }

  try {
    const updated = await updatePost(id, body);
    if (!updated) return NextResponse.json({ success: false, message: "Update failed" }, { status: 500 });
    return NextResponse.json({ success: true, data: { post: updated } });
  } catch (err) {
    console.error(`[PUT /api/blog/${id}] Failed to update post:`, err);
    const detail = err instanceof Error ? err.message : String(err);
    return NextResponse.json({ success: false, message: `Failed to update post: ${detail}` }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id }     = await params;
  const deleted    = await deletePost(id);
  if (!deleted) return NextResponse.json({ success: false, message: "Post not found" }, { status: 404 });
  return NextResponse.json({ success: true, message: "Post deleted" });
}
