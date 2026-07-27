import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getLocationById, updateLocation, deleteLocation } from "@/lib/location-store";
import { requireAdmin } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id }  = await params;
  const location = await getLocationById(id);
  if (!location) return NextResponse.json({ success: false, message: "Location not found" }, { status: 404 });
  return NextResponse.json({ success: true, data: { location } });
}

export async function PUT(req: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;

  const existing = await getLocationById(id);
  if (!existing) {
    return NextResponse.json({ success: false, message: "Location not found" }, { status: 404 });
  }

  try {
    const body = await req.json();

    if (body.seo?.keywords && typeof body.seo.keywords === "string") {
      body.seo.keywords = body.seo.keywords
        .split(",")
        .map((k: string) => k.trim())
        .filter(Boolean);
    }

    const updated = await updateLocation(id, body);
    if (!updated) return NextResponse.json({ success: false, message: "Update failed" }, { status: 500 });

    // Refresh the live page (and the old slug, in case the city name/slug changed),
    // the sitemap, and the homepage's service-areas list, so the change goes out
    // immediately instead of waiting for ISR. (Homepage is already force-dynamic,
    // so this is a no-op safety net rather than strictly required.)
    revalidatePath(`/${existing.slug}`);
    revalidatePath(`/${updated.slug}`);
    revalidatePath("/");
    revalidatePath("/sitemap.xml");

    return NextResponse.json({ success: true, data: { location: updated } });
  } catch {
    return NextResponse.json({ success: false, message: "Invalid request body" }, { status: 400 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id }  = await params;
  const existing = await getLocationById(id);
  const deleted = await deleteLocation(id);
  if (!deleted) return NextResponse.json({ success: false, message: "Location not found" }, { status: 404 });

  if (existing) revalidatePath(`/${existing.slug}`);
  revalidatePath("/");
  revalidatePath("/sitemap.xml");

  return NextResponse.json({ success: true, message: "Location deleted" });
}
