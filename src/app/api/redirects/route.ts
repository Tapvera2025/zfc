import { NextRequest, NextResponse } from "next/server";
import { listRedirects, createRedirect, getStats } from "@/lib/redirect-store";
import type { RedirectStatus } from "@/types/admin";

export async function GET(req: NextRequest) {
  const { searchParams } = req.nextUrl;

  const search = searchParams.get("search") ?? "";
  const status = (searchParams.get("status") ?? "all") as RedirectStatus | "all";
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1", 10));
  const limit = Math.min(500, Math.max(1, parseInt(searchParams.get("limit") ?? "100", 10)));

  const [result, stats] = await Promise.all([
    listRedirects({ search, status, page, limit }),
    getStats(),
  ]);

  return NextResponse.json({ success: true, data: { ...result, stats } });
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { fromPath, toPath, type, status, notes } = body;

    if (!fromPath?.trim()) return NextResponse.json({ success: false, message: "Source path is required" }, { status: 400 });
    if (!toPath?.trim()) return NextResponse.json({ success: false, message: "Destination is required" }, { status: 400 });

    const redirect = await createRedirect({
      fromPath,
      toPath,
      type: type === "302" ? "302" : "301",
      status: status === "inactive" ? "inactive" : "active",
      notes: notes ?? "",
    });

    return NextResponse.json({ success: true, data: { redirect } }, { status: 201 });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request body";
    return NextResponse.json({ success: false, message }, { status: 400 });
  }
}
