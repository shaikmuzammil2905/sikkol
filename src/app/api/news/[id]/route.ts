import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";
import { getSessionFromRequest, hasPermission } from "@/lib/auth";
import { slugify } from "@/lib/utils";

export async function GET(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  ensureDatabaseReady();
  const db = getDb();
  const article = db
    .prepare(
      `SELECT a.*, c.name AS category_name, c.slug AS category_slug
       FROM news_articles a
       JOIN categories c ON a.category_id = c.id
       WHERE (a.id = ? OR a.slug = ?) AND a.deleted_at IS NULL`
    )
    .get(Number(id) || 0, id) as Record<string, unknown> | undefined;

  if (!article) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  if (article.status !== "published") {
    const session = await getSessionFromRequest(req);
    if (!session) {
      return NextResponse.json({ error: "Article not found" }, { status: 404 });
    }
  }

  const images = db
    .prepare("SELECT id, image_url, caption FROM news_images WHERE article_id = ? ORDER BY display_order ASC")
    .all(Number(article.id));

  const related = db
    .prepare("SELECT related_article_id FROM related_articles WHERE article_id = ?")
    .all(Number(article.id)) as Array<{ related_article_id: number }>;

  return NextResponse.json({
    item: {
      ...article,
      gallery_images: images,
      related_article_ids: related.map((r) => r.related_article_id),
    },
  });
}

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await context.params;
  const articleId = Number(id);
  ensureDatabaseReady();
  const db = getDb();

  const existing = db
    .prepare("SELECT * FROM news_articles WHERE id = ? AND deleted_at IS NULL")
    .get(articleId) as { id: number; reporter_id: number | null; slug: string } | undefined;

  if (!existing) {
    return NextResponse.json({ error: "Article not found" }, { status: 404 });
  }

  if (session.role !== "admin") {
    const canEditOwn =
      hasPermission(session, "edit_own_news") && existing.reporter_id === session.reporterId;
    if (!canEditOwn && !hasPermission(session, "edit_all_news")) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  try {
    const body = await req.json();

    let nextSlug = body.slug ? slugify(body.slug) : existing.slug;
    if (nextSlug !== existing.slug) {
      const clash = db
        .prepare("SELECT id FROM news_articles WHERE slug = ? AND id != ?")
        .get(nextSlug, articleId);
      if (clash) {
        nextSlug = `${nextSlug}-${articleId}`;
      }
    }

    let nextStatus = body.status;
    if (nextStatus && session.role !== "admin" && !hasPermission(session, "publish_news")) {
      nextStatus = "draft";
    }

    db.prepare(
      `UPDATE news_articles SET
        title = COALESCE(?, title),
        slug = ?,
        summary = COALESCE(?, summary),
        content = COALESCE(?, content),
        featured_image = COALESCE(?, featured_image),
        video_url = COALESCE(?, video_url),
        category_id = COALESCE(?, category_id),
        region = COALESCE(?, region),
        reporter_id = COALESCE(?, reporter_id),
        status = COALESCE(?, status),
        is_featured = COALESCE(?, is_featured),
        is_breaking = COALESCE(?, is_breaking),
        seo_title = COALESCE(?, seo_title),
        seo_description = COALESCE(?, seo_description),
        seo_keywords = COALESCE(?, seo_keywords),
        published_at = COALESCE(?, published_at),
        updated_at = datetime('now')
      WHERE id = ?`
    ).run(
      body.title ?? null,
      nextSlug,
      body.summary ?? null,
      body.content ?? null,
      body.featured_image ?? null,
      body.video_url ?? null,
      body.category_id ? Number(body.category_id) : null,
      body.region ?? null,
      body.reporter_id !== undefined ? body.reporter_id : null,
      nextStatus ?? null,
      body.is_featured !== undefined ? (body.is_featured ? 1 : 0) : null,
      body.is_breaking !== undefined ? (body.is_breaking ? 1 : 0) : null,
      body.seo_title ?? null,
      body.seo_description ?? null,
      body.seo_keywords ?? null,
      body.published_at ?? null,
      articleId
    );

    if (Array.isArray(body.gallery_images)) {
      db.prepare("DELETE FROM news_images WHERE article_id = ?").run(articleId);
      const insImg = db.prepare(
        "INSERT INTO news_images (article_id, image_url, display_order) VALUES (?, ?, ?)"
      );
      body.gallery_images.forEach((url: string, idx: number) => {
        if (url && url.trim()) insImg.run(articleId, url.trim(), idx);
      });
    }

    if (Array.isArray(body.related_article_ids)) {
      db.prepare("DELETE FROM related_articles WHERE article_id = ?").run(articleId);
      const insRel = db.prepare(
        "INSERT OR IGNORE INTO related_articles (article_id, related_article_id) VALUES (?, ?)"
      );
      for (const relId of body.related_article_ids) {
        if (Number(relId) !== articleId) insRel.run(articleId, Number(relId));
      }
    }

    const updated = db.prepare("SELECT * FROM news_articles WHERE id = ?").get(articleId);
    return NextResponse.json({ item: updated });
  } catch (err) {
    console.error("Update article error:", err);
    return NextResponse.json({ error: "Failed to update article" }, { status: 500 });
  }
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
  const articleId = Number(id);
  ensureDatabaseReady();
  const db = getDb();

  db.prepare("UPDATE news_articles SET deleted_at = datetime('now') WHERE id = ?").run(articleId);
  return NextResponse.json({ success: true });
}
