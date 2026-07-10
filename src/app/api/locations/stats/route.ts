import { NextResponse } from "next/server";
import { getLocationStats } from "@/lib/location-store";

export async function GET() {
  const stats = await getLocationStats();
  return NextResponse.json({ success: true, data: stats });
}
