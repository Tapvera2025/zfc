import { NextResponse } from "next/server";
import { getLocationStats } from "@/lib/location-store";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  const stats = await getLocationStats();
  return NextResponse.json({ success: true, data: stats });
}
