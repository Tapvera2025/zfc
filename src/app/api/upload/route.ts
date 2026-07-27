import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";
import { requireAdmin } from "@/lib/auth";

const ALLOWED_TYPES: Record<"image" | "video", string[]> = {
  image: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/gif",
    "image/svg+xml",
  ],
  video: [
    "video/mp4",
    "video/webm",
    "video/quicktime",
  ],
};

// Video files are much larger than images — cap generously but well under
// Cloudinary's free-tier per-file limit. NOTE: if uploads over ~1 MB start
// failing with a network/502-style error rather than this route's own JSON
// error, check nginx's `client_max_body_size` on the server — it defaults
// to 1 MB and sits in front of this route, so it can reject a large video
// before Next.js (or this code) ever sees the request.
const MAX_BYTES: Record<"image" | "video", number> = {
  image: 4 * 1024 * 1024,   // 4 MB
  video: 50 * 1024 * 1024,  // 50 MB
};

cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key:    process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Admin-only — used by the blog/location editors' image & video upload
// widgets. (The separate public upload path for booking-flow payment
// receipts is /api/upload-receipt, not this route.)
export async function POST(req: NextRequest) {
  const denied = await requireAdmin();
  if (denied) return denied;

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

  const file       = formData.get("file")   as File   | null;
  const folder     = (formData.get("folder") as string | null) ?? "uploads";
  const rawType    = (formData.get("type")   as string | null) ?? "image";
  const mediaType: "image" | "video" = rawType === "video" ? "video" : "image";

  if (!file) {
    return NextResponse.json({ success: false, message: "No file provided." }, { status: 400 });
  }

  if (!ALLOWED_TYPES[mediaType].includes(file.type)) {
    const label = mediaType === "video" ? "MP4, WebM, or MOV" : "JPEG, PNG, WebP, GIF, or SVG";
    return NextResponse.json(
      { success: false, message: `File type not allowed. Use ${label}.` },
      { status: 400 },
    );
  }

  if (file.size > MAX_BYTES[mediaType]) {
    const label = mediaType === "video" ? "50 MB" : "4 MB";
    return NextResponse.json(
      { success: false, message: `File too large. Maximum size is ${label}.` },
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
      resource_type: mediaType,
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
