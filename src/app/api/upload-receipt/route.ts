import { NextRequest, NextResponse } from "next/server";
import { v2 as cloudinary } from "cloudinary";

const ALLOWED_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "application/pdf",
];
const MAX_BYTES = 4 * 1024 * 1024; // 4 MB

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

  const file = formData.get("file") as File | null;

  if (!file) {
    return NextResponse.json({ success: false, message: "No file provided." }, { status: 400 });
  }

  if (!ALLOWED_TYPES.includes(file.type)) {
    return NextResponse.json(
      { success: false, message: "File type not allowed. Use JPEG, PNG, WebP, or PDF." },
      { status: 400 },
    );
  }

  if (file.size > MAX_BYTES) {
    return NextResponse.json(
      { success: false, message: "File too large. Maximum size is 4 MB." },
      { status: 400 },
    );
  }

  try {
    const buffer  = Buffer.from(await file.arrayBuffer());
    const dataUri = `data:${file.type};base64,${buffer.toString("base64")}`;

    const isPdf = file.type === "application/pdf";
    const result = await cloudinary.uploader.upload(dataUri, {
      folder:        "zfc/receipts",
      resource_type: isPdf ? "auto" : "image",
      public_id:     `receipt-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      format:        isPdf ? "pdf" : undefined,
    });

    return NextResponse.json(
      {
        success: true,
        data: {
          url:          result.secure_url,
          publicId:     result.public_id,
          resourceType: result.resource_type,
          format:       result.format,
        },
      },
      { status: 201 },
    );
  } catch (err) {
    console.error("[upload-receipt] Cloudinary error:", err);
    return NextResponse.json({ success: false, message: "Upload failed. Please try again." }, { status: 500 });
  }
}
