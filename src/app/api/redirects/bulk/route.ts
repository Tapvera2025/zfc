import { NextRequest, NextResponse } from "next/server";
import { bulkCreateRedirects } from "@/lib/redirect-store";
import { requireAdmin } from "@/lib/auth";

export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

  try {
    const body = await req.json();
    const text: string = body?.text ?? "";
    if (!text.trim()) {
      return NextResponse.json({ success: false, message: "Paste at least one line" }, { status: 400 });
    }

    const result = await bulkCreateRedirects(text);
    return NextResponse.json({ success: true, data: result });
  } catch {
    return NextResponse.json({ success: false, message: "Invalid request body" }, { status: 400 });
  }
}
