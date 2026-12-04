import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";
import { getSessionFromRequest } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const catId = Number(id);
  const body = await req.json();

  ensureDatabaseReady();
  const db = getDb();

  db.prepare(
    `UPDATE categories SET
      name = COALESCE(?, name),
      name_te = COALESCE(?, name_te),
      slug = COALESCE(?, slug),
      icon = COALESCE(?, icon),
      image_url = COALESCE(?, image_url),
      description = COALESCE(?, description),
      display_order = COALESCE(?, display_order),
      is_active = COALESCE(?, is_active),
      seo_title = COALESCE(?, seo_title),
      seo_description = COALESCE(?, seo_description),
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    body.name ?? null,
    body.name_te ?? null,
    body.slug ? slugify(body.slug) : null,
    body.icon ?? null,
    body.image_url ?? null,
    body.description ?? null,
    body.display_order !== undefined ? Number(body.display_order) : null,
    body.is_active !== undefined ? (body.is_active ? 1 : 0) : null,
    body.seo_title ?? null,
    body.seo_description ?? null,
    catId
  );

  const item = db.prepare("SELECT * FROM categories WHERE id = ?").get(catId);
  return NextResponse.json({ item });
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const catId = Number(id);
  const reassignTo = new URL(req.url).searchParams.get("reassignTo");

  ensureDatabaseReady();
  const db = getDb();

  const publishedCount = db
    .prepare(
      "SELECT COUNT(*) as c FROM news_articles WHERE category_id = ? AND status = 'published' AND deleted_at IS NULL"
    )
    .get(catId) as { c: number };

  if (publishedCount.c > 0 && !reassignTo) {
    return NextResponse.json(
      {
        error: `Cannot delete category: ${publishedCount.c} published article(s) still use this category. Reassign articles first.`,
      },
      { status: 409 }
    );
  }

  if (reassignTo) {
    db.prepare("UPDATE news_articles SET category_id = ? WHERE category_id = ?").run(
      Number(reassignTo),
      catId
    );
  }

  db.prepare("DELETE FROM categories WHERE id = ?").run(catId);
  return NextResponse.json({ success: true });
}
