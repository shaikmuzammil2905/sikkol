import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";
import { getSessionFromRequest } from "@/lib/auth";

export async function GET() {
  ensureDatabaseReady();
  const db = getDb();
  const items = db.prepare("SELECT * FROM seo_metadata ORDER BY id ASC").all();
  return NextResponse.json({ items });
}

export async function PUT(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  if (!body.page_key) {
    return NextResponse.json({ error: "page_key is required" }, { status: 400 });
  }

  ensureDatabaseReady();
  const db = getDb();
  db.prepare(
    `INSERT INTO seo_metadata (page_key, meta_title, meta_description, meta_keywords, og_image, canonical_url, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, datetime('now'))
     ON CONFLICT(page_key) DO UPDATE SET
       meta_title = excluded.meta_title,
       meta_description = excluded.meta_description,
       meta_keywords = excluded.meta_keywords,
       og_image = excluded.og_image,
       canonical_url = excluded.canonical_url,
       updated_at = datetime('now')`
  ).run(
    body.page_key,
    body.meta_title || "",
    body.meta_description || "",
    body.meta_keywords || "",
    body.og_image || "",
    body.canonical_url || ""
  );

  const item = db.prepare("SELECT * FROM seo_metadata WHERE page_key = ?").get(body.page_key);
  return NextResponse.json({ item });
}
