import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
];
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB — stays under Next.js default body limit

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

export async function POST(req: NextRequest) {
  if (
    !process.env.CLOUDINARY_CLOUD_NAME ||
    !process.env.CLOUDINARY_API_KEY ||
    !process.env.CLOUDINARY_API_SECRET
  ) {
    return NextResponse.json(
      { success: false, message: "Cloudinary is not configured. Set CLOUDINARY_* environment variables." },
      { status: 503 },
    );
  }

  let formData: FormData;
  try {
    formData = await req.formData();
  } catch {
    return NextResponse.json({ success: false, message: "Invalid multipart request." }, { status: 400 });
  }

  const file   = formData.get("file")   as File   | null;
  const folder = (formData.get("folder") as string | null) ?? "uploads";

  if (!file) {
    return NextResponse.json({ success: false, message: "No file provided." }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { success: false, message: "File type not allowed. Use JPEG, PNG, WebP, GIF, or SVG." },
      { status: 400 },
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { success: false, message: "File too large. Maximum size is 4 MB." },
      { status: 400 },
    );
  }

  // Cloudinary folders can't contain "..", so a stray folder value can't escape zfc/.
  const safeFolder = folder.replace(/\.\./g, "").replace(/^\/+|\/+$/g, "") || "uploads";

  try {
    const buffer  = Buffer.from(await file.arrayBuffer());
    const dataUri = `data:${file.type};base64,${buffer.toString("base64")}`;

    const result = await cloudinary.uploader.upload(dataUri, {
      folder:        `zfc/${safeFolder}`,
      resource_type: "image",
      public_id:     `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    });

    return NextResponse.json(
      { success: true, data: { url: result.secure_url, key: result.public_id } },
      { status: 201 },
    );
  } catch (err) {
    console.error("[upload] Cloudinary error:", err);
    return NextResponse.json({ success: false, message: "Upload failed. Please try again." }, { status: 500 });
  }
}
