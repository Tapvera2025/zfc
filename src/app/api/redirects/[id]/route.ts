import { NextRequest, NextResponse } from "next/server";
import { getRedirectById, updateRedirect, deleteRedirect } from "@/lib/redirect-store";
import { requireAdmin } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

export async function GET(_req: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;
  const redirect = await getRedirectById(id);
  if (!redirect) return NextResponse.json({ success: false, message: "Redirect not found" }, { status: 404 });
  return NextResponse.json({ success: true, data: { redirect } });
}

export async function PUT(req: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;

  if (!(await getRedirectById(id))) {
    return NextResponse.json({ success: false, message: "Redirect not found" }, { status: 404 });
  }

  try {
    const body = await req.json();
    const updated = await updateRedirect(id, body);
    if (!updated) return NextResponse.json({ success: false, message: "Update failed" }, { status: 500 });
    return NextResponse.json({ success: true, data: { redirect: updated } });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Invalid request body";
    return NextResponse.json({ success: false, message }, { status: 400 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { id } = await params;
  const deleted = await deleteRedirect(id);
  if (!deleted) return NextResponse.json({ success: false, message: "Redirect not found" }, { status: 404 });
  return NextResponse.json({ success: true, message: "Redirect deleted" });
}
