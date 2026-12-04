import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";
import { getSessionFromRequest } from "@/lib/auth";
import { extractYouTubeId, slugify } from "@/lib/utils";

export async function GET(req: NextRequest) {
  ensureDatabaseReady();
  const db = getDb();
  const { searchParams } = new URL(req.url);
  const category = searchParams.get("category");
  const all = searchParams.get("all") === "1";
  const session = all ? await getSessionFromRequest(req) : null;

  const where: string[] = [];
  const params: (string | number)[] = [];

  if (!all || !session) {
    where.push("v.is_published = 1");
  }
  if (category && category !== "all") {
    where.push("c.slug = ?");
    params.push(category);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const items = db
    .prepare(
      `SELECT v.*, COALESCE(c.name, 'Uncut') AS category_name, COALESCE(c.slug, 'uncut') AS category_slug
       FROM videos v
       LEFT JOIN categories c ON v.category_id = c.id
       ${whereSql}
       ORDER BY v.is_featured DESC, v.published_at DESC`
    )
    .all(...params);

  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  if (!body.title?.trim()) {
    return NextResponse.json({ error: "Video title is required" }, { status: 400 });
  }

  ensureDatabaseReady();
  const db = getDb();
  let slug = body.slug?.trim() ? slugify(body.slug) : slugify(body.title);
  if (db.prepare("SELECT id FROM videos WHERE slug = ?").get(slug)) {
    slug = `${slug}-${Date.now().toString(36).slice(-4)}`;
  }

  let thumbnailUrl = body.thumbnail_url || "";
  if (!thumbnailUrl && body.youtube_url) {
    const ytId = extractYouTubeId(body.youtube_url);
    if (ytId) thumbnailUrl = `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
  }

  const res = db
    .prepare(
      `INSERT INTO videos (title, slug, description, youtube_url, video_file_url, thumbnail_url, category_id, duration, is_featured, is_published, published_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      body.title.trim(),
      slug,
      body.description || "",
      body.youtube_url || "",
      body.video_file_url || "",
      thumbnailUrl || "/images/news/video-interview.svg",
      body.category_id ? Number(body.category_id) : null,
      body.duration || "05:00",
      body.is_featured ? 1 : 0,
      body.is_published !== false ? 1 : 0,
      body.published_at || new Date().toISOString()
    );

  const item = db.prepare("SELECT * FROM videos WHERE id = ?").get(Number(res.lastInsertRowid));
  return NextResponse.json({ item }, { status: 201 });
}
