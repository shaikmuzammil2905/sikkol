import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";
import { getSessionFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  ensureDatabaseReady();
  const db = getDb();

  const totalNews = (
    db.prepare("SELECT COUNT(*) as c FROM news_articles WHERE deleted_at IS NULL").get() as { c: number }
  ).c;
  const publishedNews = (
    db
      .prepare("SELECT COUNT(*) as c FROM news_articles WHERE status = 'published' AND deleted_at IS NULL")
      .get() as { c: number }
  ).c;
  const draftNews = (
    db
      .prepare("SELECT COUNT(*) as c FROM news_articles WHERE status = 'draft' AND deleted_at IS NULL")
      .get() as { c: number }
  ).c;
  const totalCategories = (
    db.prepare("SELECT COUNT(*) as c FROM categories WHERE is_active = 1").get() as { c: number }
  ).c;
  const totalVideos = (db.prepare("SELECT COUNT(*) as c FROM videos").get() as { c: number }).c;
  const totalEnquiries = (db.prepare("SELECT COUNT(*) as c FROM enquiries").get() as { c: number }).c;
  const newEnquiries = (
    db.prepare("SELECT COUNT(*) as c FROM enquiries WHERE status = 'new'").get() as { c: number }
  ).c;

  const recentNews = db
    .prepare(
      `SELECT a.id, a.title, a.slug, a.status, a.region, a.views, a.published_at, c.name AS category_name
       FROM news_articles a
       JOIN categories c ON a.category_id = c.id
       WHERE a.deleted_at IS NULL
       ORDER BY a.created_at DESC
       LIMIT 6`
    )
    .all();

  const recentEnquiries = db
    .prepare("SELECT * FROM enquiries ORDER BY created_at DESC LIMIT 5")
    .all();

  return NextResponse.json({
    counts: {
      totalNews,
      publishedNews,
      draftNews,
      totalCategories,
      totalVideos,
      totalEnquiries,
      newEnquiries,
    },
    recentNews,
    recentEnquiries,
  });
}
