import { NextRequest, NextResponse } from "next/server";
import { getPostById, updateCoreWebVitals } from "@/lib/blog-store";
import { fetchPageSpeed } from "@/lib/pagespeed";
import { siteConfig } from "@/config/site";
import { requireAdmin } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

// On-demand Core Web Vitals check (Google PageSpeed Insights, real lab
// data). Only meaningful for published posts — PageSpeed needs a live,
// publicly reachable URL. Not run automatically on save: a run takes
// several seconds and the API is rate-limited.
export async function POST(_req: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;
  const post = await getPostById(id);
  if (!post) {
    return NextResponse.json({ success: false, message: "Post not found" }, { status: 404 });
  }
  if (post.status !== "published") {
    return NextResponse.json(
      { success: false, message: "Publish this post first — PageSpeed needs a live URL to test." },
      { status: 400 }
    );
  }

  try {
    const url = `${siteConfig.siteUrl}/blog/${post.slug}`;
    const result = await fetchPageSpeed(url);
    await updateCoreWebVitals(id, result);
    return NextResponse.json({ success: true, data: { coreWebVitals: result } });
  } catch (err) {
    return NextResponse.json(
      { success: false, message: err instanceof Error ? err.message : "PageSpeed check failed" },
      { status: 502 }
    );
  }
}
