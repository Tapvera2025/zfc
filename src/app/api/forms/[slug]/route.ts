import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { getFormDefinition, setFormDefinition, listForms } from "@/lib/form-store";
import { requireAdmin } from "@/lib/auth";

type Params = { params: Promise<{ slug: string }> };

const VALID_SLUGS = new Set(listForms().map((f) => f.slug));

// Pages that render this form and need revalidating after a save.
const SLUG_TO_PATHS: Record<string, string[]> = {
  contact: ["/contact", "/", "/about"],
};

export async function GET(_req: NextRequest, { params }: Params) {
  const { slug } = await params;
  if (!VALID_SLUGS.has(slug)) {
    return NextResponse.json({ success: false, message: "Unknown form slug" }, { status: 404 });
  }
  const def = await getFormDefinition(slug);
  return NextResponse.json({ success: true, data: def });
}

export async function PUT(req: NextRequest, { params }: Params) {
  const denied = await requireAdmin();
  if (denied) return denied;

  const { slug } = await params;

  if (!VALID_SLUGS.has(slug)) {
    return NextResponse.json({ success: false, message: "Unknown form slug" }, { status: 400 });
  }

  try {
    const body = await req.json();
    if (!Array.isArray(body?.fields)) {
      return NextResponse.json({ success: false, message: "fields must be an array" }, { status: 400 });
    }

    await setFormDefinition(slug, body);

    for (const path of SLUG_TO_PATHS[slug] ?? []) revalidatePath(path);

    return NextResponse.json({ success: true, data: body });
  } catch {
    return NextResponse.json({ success: false, message: "Invalid JSON body" }, { status: 400 });
  }
}
