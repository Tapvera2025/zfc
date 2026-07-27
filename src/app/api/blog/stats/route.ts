import { NextResponse } from "next/server";
import { getStats } from "@/lib/blog-store";
import { requireAdmin } from "@/lib/auth";

export async function GET() {
  const denied = await requireAdmin();
  if (denied) return denied;

  const stats = await getStats();
  return NextResponse.json({ success: true, data: stats });
}
