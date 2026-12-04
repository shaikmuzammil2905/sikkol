import { NextRequest, NextResponse } from "next/server";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { getSessionFromRequest, hasPermission } from "@/lib/auth";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";

const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/svg+xml",
  "image/avif",
]);

const ALLOWED_VIDEO_TYPES = new Set([
  "video/mp4",
  "video/webm",
  "video/ogg",
]);

const MAX_IMAGE_SIZE = 10 * 1024 * 1024; // 10MB
const MAX_VIDEO_SIZE = 100 * 1024 * 1024; // 100MB

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || (!hasPermission(session, "upload_media") && session.role !== "admin")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const category = String(formData.get("category") || "general").replace(/[^a-z0-9_-]/gi, "");

    if (!file) {
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    const isImage = ALLOWED_IMAGE_TYPES.has(file.type);
    const isVideo = ALLOWED_VIDEO_TYPES.has(file.type);

    if (!isImage && !isVideo) {
      return NextResponse.json(
        { error: "Unsupported file type. Allowed: JPG, PNG, WebP, AVIF, SVG, MP4, WebM." },
        { status: 400 }
      );
    }

    const maxSize = isVideo ? MAX_VIDEO_SIZE : MAX_IMAGE_SIZE;
    if (file.size > maxSize) {
      return NextResponse.json(
        { error: `File too large. Max allowed is ${isVideo ? "100MB" : "10MB"}.` },
        { status: 400 }
      );
    }

    const ext = path.extname(file.name) || (isVideo ? ".mp4" : ".webp");
    const safeName = `${Date.now()}-${crypto.randomBytes(6).toString("hex")}${ext.toLowerCase()}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    let url = "";
    if (process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME) {
      if (isVideo) {
        return NextResponse.json(
          { error: "Direct video file upload requires external object storage on serverless. Please use a YouTube URL." },
          { status: 400 }
        );
      }
      url = `data:${file.type};base64,${buffer.toString("base64")}`;
    } else {
      const uploadDir = path.join(process.cwd(), "public", "uploads", category);
      fs.mkdirSync(uploadDir, { recursive: true });
      fs.writeFileSync(path.join(uploadDir, safeName), buffer);
      url = `/uploads/${category}/${safeName}`;
    }

    ensureDatabaseReady();
    const db = getDb();
    db.prepare(
      `INSERT INTO media_files (filename, original_name, mime_type, size_bytes, url, category, uploaded_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`
    ).run(safeName, file.name, file.type, file.size, url, category, session.userId);

    return NextResponse.json({ url, filename: safeName, size: file.size, mimeType: file.type }, { status: 201 });
  } catch (err) {
    console.error("Upload error:", err);
    return NextResponse.json({ error: "File upload failed" }, { status: 500 });
  }
}
