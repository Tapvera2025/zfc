import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getSiteSettings, setSiteSettings } from "@/lib/site-settings-store";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const settings = await getSiteSettings();
  return NextResponse.json({ success: true, data: settings });
}

export async function PUT(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await req.json();
    await setSiteSettings(body);

    // Navbar/Footer render on every page — revalidate the ones most likely
    // to be statically cached; client-fetched instances (Navbar, ServicesPageHeader,
    // Footer) will also pick up the change on next mount regardless.
    revalidatePath("/", "layout");

    return NextResponse.json({ success: true, data: body });
  } catch {
    return NextResponse.json({ success: false, message: "Invalid JSON body" }, { status: 400 });
  }
}
