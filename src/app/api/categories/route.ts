import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";
import { getSessionFromRequest } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function GET(req: NextRequest) {
  ensureDatabaseReady();
  const db = getDb();
  const all = new URL(req.url).searchParams.get("all") === "1";
  const items = db
    .prepare(
      `SELECT c.*, (SELECT COUNT(*) FROM news_articles a WHERE a.category_id = c.id AND a.deleted_at IS NULL) AS article_count
       FROM categories c
       ${all ? "" : "WHERE c.is_active = 1"}
       ORDER BY c.display_order ASC, c.id ASC`
    )
    .all();
  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  if (!body.name?.trim()) {
    return NextResponse.json({ error: "Category name is required" }, { status: 400 });
  }

  ensureDatabaseReady();
  const db = getDb();
  const slug = body.slug?.trim() ? slugify(body.slug) : slugify(body.name);

  try {
    const res = db
      .prepare(
        `INSERT INTO categories (name, name_te, slug, icon, image_url, description, display_order, is_active, seo_title, seo_description)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        body.name.trim(),
        body.name_te || "",
        slug,
        body.icon || "newspaper",
        body.image_url || "",
        body.description || "",
        Number(body.display_order || 10),
        body.is_active !== false ? 1 : 0,
        body.seo_title || `${body.name} - SIKKOL EXPRESS`,
        body.seo_description || body.description || ""
      );
    const item = db.prepare("SELECT * FROM categories WHERE id = ?").get(Number(res.lastInsertRowid));
    return NextResponse.json({ item }, { status: 201 });
  } catch (err) {
    console.error("Create category error:", err);
    return NextResponse.json({ error: "Category slug already exists or invalid data" }, { status: 400 });
  }
}
