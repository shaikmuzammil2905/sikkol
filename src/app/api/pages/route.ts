import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";
import { getSessionFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  ensureDatabaseReady();
  const db = getDb();
  const slug = new URL(req.url).searchParams.get("slug");
  if (slug) {
    const page = db.prepare("SELECT * FROM website_pages WHERE slug = ?").get(slug);
    return NextResponse.json({ item: page || null });
  }
  const items = db.prepare("SELECT * FROM website_pages ORDER BY id ASC").all();
  return NextResponse.json({ items });
}

export async function PUT(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  if (!body.slug) {
    return NextResponse.json({ error: "Page slug is required" }, { status: 400 });
  }

  ensureDatabaseReady();
  const db = getDb();
  db.prepare(
    `UPDATE website_pages SET
      title = COALESCE(?, title),
      title_te = COALESCE(?, title_te),
      content = COALESCE(?, content),
      seo_title = COALESCE(?, seo_title),
      seo_description = COALESCE(?, seo_description),
      updated_at = datetime('now')
     WHERE slug = ?`
  ).run(
    body.title ?? null,
    body.title_te ?? null,
    body.content ?? null,
    body.seo_title ?? null,
    body.seo_description ?? null,
    body.slug
  );

  const item = db.prepare("SELECT * FROM website_pages WHERE slug = ?").get(body.slug);
  return NextResponse.json({ item });
}
