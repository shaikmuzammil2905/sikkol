import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";
import { getSessionFromRequest, hasPermission } from "@/lib/auth";
import { slugify } from "@/lib/utils";
import { generateOrSelectArticleImage } from "@/lib/imageGen";

const articleSchema = z.object({
  title: z.string().min(3),
  slug: z.string().optional(),
  summary: z.string().default(""),
  content: z.string().default(""),
  featured_image: z.string().default(""),
  video_url: z.string().default(""),
  category_id: z.coerce.number().int().positive(),
  region: z.enum(["srikakulam", "andhra-pradesh", "national", "general"]).default("srikakulam"),
  reporter_id: z.coerce.number().int().positive().nullable().optional(),
  status: z.enum(["draft", "published", "unpublished"]).default("published"),
  is_featured: z.boolean().or(z.number()).default(false),
  is_breaking: z.boolean().or(z.number()).default(false),
  seo_title: z.string().default(""),
  seo_description: z.string().default(""),
  seo_keywords: z.string().default(""),
  published_at: z.string().optional(),
  gallery_images: z.array(z.string()).optional(),
  related_article_ids: z.array(z.number()).optional(),
});

export async function GET(req: NextRequest) {
  ensureDatabaseReady();
  const db = getDb();
  const { searchParams } = new URL(req.url);

  const category = searchParams.get("category");
  const region = searchParams.get("region");
  const q = searchParams.get("q");
  const status = searchParams.get("status");
  const featured = searchParams.get("featured");
  const includeAll = searchParams.get("all") === "1";
  const limit = Math.min(Number(searchParams.get("limit") || 20), 100);
  const offset = Math.max(Number(searchParams.get("offset") || 0), 0);

  let session = null;
  if (includeAll || status) {
    session = await getSessionFromRequest(req);
  }

  const where: string[] = ["a.deleted_at IS NULL"];
  const params: (string | number)[] = [];

  if (!includeAll || !session) {
    where.push("a.status = 'published'");
  } else if (status && status !== "all") {
    where.push("a.status = ?");
    params.push(status);
  }

  if (category) {
    where.push("(c.slug = ? OR c.id = ?)");
    params.push(category, Number(category) || 0);
  }

  if (region) {
    where.push("a.region = ?");
    params.push(region);
  }

  if (featured === "1") {
    where.push("a.is_featured = 1");
  }

  if (q && q.trim()) {
    const like = `%${q.trim()}%`;
    where.push("(a.title LIKE ? OR a.summary LIKE ? OR a.content LIKE ? OR c.name LIKE ?)");
    params.push(like, like, like, like);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";

  const totalRow = db
    .prepare(
      `SELECT COUNT(*) as total
       FROM news_articles a
       JOIN categories c ON a.category_id = c.id
       ${whereSql}`
    )
    .get(...params) as { total: number };

  const items = db
    .prepare(
      `SELECT a.*, c.name AS category_name, c.name_te AS category_name_te, c.slug AS category_slug,
              COALESCE(r.name, 'Sikkol Express Desk') AS reporter_name
       FROM news_articles a
       JOIN categories c ON a.category_id = c.id
       LEFT JOIN reporters r ON a.reporter_id = r.id
       ${whereSql}
       ORDER BY a.published_at DESC, a.id DESC
       LIMIT ? OFFSET ?`
    )
    .all(...params, limit, offset);

  return NextResponse.json({
    items,
    total: totalRow.total,
    limit,
    offset,
  });
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || (!hasPermission(session, "create_news") && session.role !== "admin")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const body = await req.json();
    const parsed = articleSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Validation failed", details: parsed.error.flatten() },
        { status: 400 }
      );
    }

    ensureDatabaseReady();
    const db = getDb();
    const data = parsed.data;

    let finalSlug = data.slug?.trim() ? slugify(data.slug) : slugify(data.title);
    const existingSlug = db.prepare("SELECT id FROM news_articles WHERE slug = ?").get(finalSlug);
    if (existingSlug) {
      finalSlug = `${finalSlug}-${Date.now().toString(36).slice(-4)}`;
    }

    // Reporters without publish_news permission must save as draft
    let finalStatus = data.status;
    if (session.role !== "admin" && !hasPermission(session, "publish_news")) {
      finalStatus = "draft";
    }

    const reporterId = data.reporter_id ?? session.reporterId ?? null;
    const publishedAt = data.published_at || new Date().toISOString();

    let featuredImage = data.featured_image?.trim() || "";
    if (!featuredImage) {
      const cat = db
        .prepare("SELECT slug FROM categories WHERE id = ?")
        .get(data.category_id) as { slug: string } | undefined;
      const generated = await generateOrSelectArticleImage({
        title: data.title,
        categorySlug: cat?.slug || "politics",
        region: data.region,
        userId: session.userId,
      });
      featuredImage = generated.url;
    }

    const res = db
      .prepare(
        `INSERT INTO news_articles
         (title, slug, summary, content, featured_image, video_url, category_id, region, reporter_id, status, is_featured, is_breaking, seo_title, seo_description, seo_keywords, published_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
      )
      .run(
        data.title,
        finalSlug,
        data.summary,
        data.content,
        featuredImage,
        data.video_url,
        data.category_id,
        data.region,
        reporterId,
        finalStatus,
        data.is_featured ? 1 : 0,
        data.is_breaking ? 1 : 0,
        data.seo_title || `${data.title} | SIKKOL EXPRESS`,
        data.seo_description || data.summary,
        data.seo_keywords,
        publishedAt
      );

    const articleId = Number(res.lastInsertRowid);

    if (data.gallery_images?.length) {
      const insImg = db.prepare(
        "INSERT INTO news_images (article_id, image_url, display_order) VALUES (?, ?, ?)"
      );
      data.gallery_images.forEach((url, idx) => {
        if (url.trim()) insImg.run(articleId, url.trim(), idx);
      });
    }

    if (data.related_article_ids?.length) {
      const insRel = db.prepare(
        "INSERT OR IGNORE INTO related_articles (article_id, related_article_id) VALUES (?, ?)"
      );
      for (const relId of data.related_article_ids) {
        if (relId !== articleId) insRel.run(articleId, relId);
      }
    }

    const created = db.prepare("SELECT * FROM news_articles WHERE id = ?").get(articleId);
    return NextResponse.json({ item: created }, { status: 201 });
  } catch (err) {
    console.error("Create article error:", err);
    return NextResponse.json({ error: "Failed to create article." }, { status: 500 });
  }
}
