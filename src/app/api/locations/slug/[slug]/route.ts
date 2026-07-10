import { NextRequest, NextResponse } from "next/server";
import { getLocationBySlug } from "@/lib/location-store";

type Params = { params: Promise<{ slug: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const { slug }  = await params;
  const location  = await getLocationBySlug(slug);
  if (!location || location.status !== "published") {
    return NextResponse.json({ success: false, message: "Location not found" }, { status: 404 });
  }
  return NextResponse.json({ success: true, data: { location } });
}
