import { getDb } from "./db";
import { ensureDatabaseReady } from "./schema";

export interface CategoryRecord {
  id: number;
  name: string;
  name_te: string;
  slug: string;
  icon: string;
  image_url: string;
  description: string;
  display_order: number;
  is_active: number;
  show_in_nav: number;
  show_on_home: number;
  seo_title: string;
  seo_description: string;
}

export interface ArticleRecord {
  id: number;
  title: string;
  slug: string;
  summary: string;
  content: string;
  featured_image: string;
  video_url: string;
  category_id: number;
  category_name: string;
  category_name_te: string;
  category_slug: string;
  region: string;
  reporter_id: number | null;
  reporter_name: string;
  reporter_image: string;
  status: string;
  is_featured: number;
  is_breaking: number;
  views: number;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export interface BreakingNewsRecord {
  id: number;
  headline: string;
  article_id: number | null;
  article_slug: string | null;
  url: string;
  display_order: number;
  is_active: number;
}

export interface VideoRecord {
  id: number;
  title: string;
  slug: string;
  description: string;
  youtube_url: string;
  video_file_url: string;
  thumbnail_url: string;
  category_id: number | null;
  category_name: string;
  category_slug: string;
  duration: string;
  is_featured: number;
  is_published: number;
  views: number;
  published_at: string;
}

export interface WebsiteSettings {
  id: number;
  site_name: string;
  tagline_te: string;
  logo_url: string;
  contact_phone: string;
  contact_email: string;
  advertise_email: string;
  website_url: string;
  location_label: string;
  footer_description: string;
  copyright_text: string;
  youtube_url: string;
  facebook_url: string;
  instagram_url: string;
  x_url: string;
  whatsapp_url: string;
  telegram_url: string;
  ticker_enabled: number;
}

export interface GrievanceDetails {
  id: number;
  officer_name: string;
  designation: string;
  phone: string;
  email: string;
  address: string;
  updated_at: string;
}

export interface AdvertisementRecord {
  id: number;
  title: string;
  image_url: string;
  link_url: string;
  placement: string;
  display_order: number;
  is_active: number;
  start_date: string;
  end_date: string;
  clicks: number;
}

const ARTICLE_SELECT = `
  SELECT
    a.id, a.title, a.slug, a.summary, a.content, a.featured_image, a.video_url,
    a.category_id, c.name AS category_name, c.name_te AS category_name_te, c.slug AS category_slug,
    a.region, a.reporter_id,
    COALESCE(r.name, 'Sikkol Express Desk') AS reporter_name,
    COALESCE(r.profile_image, '') AS reporter_image,
    a.status, a.is_featured, a.is_breaking, a.views,
    a.seo_title, a.seo_description, a.seo_keywords,
    a.published_at, a.created_at, a.updated_at
  FROM news_articles a
  JOIN categories c ON a.category_id = c.id
  LEFT JOIN reporters r ON a.reporter_id = r.id
`;

function plain<T>(val: T): T {
  if (val === null || val === undefined) return val;
  if (Array.isArray(val)) return val.map((item) => ({ ...item })) as unknown as T;
  if (typeof val === "object") return { ...val };
  return val;
}

export function getWebsiteSettings(): WebsiteSettings {
  ensureDatabaseReady();
  const db = getDb();
  return plain(db.prepare("SELECT * FROM website_settings WHERE id = 1").get()) as unknown as WebsiteSettings;
}

export function getGrievanceDetails(): GrievanceDetails {
  ensureDatabaseReady();
  const db = getDb();
  return plain(db.prepare("SELECT * FROM grievance_details WHERE id = 1").get()) as unknown as GrievanceDetails;
}

export function getActiveCategories(): CategoryRecord[] {
  ensureDatabaseReady();
  const db = getDb();
  return plain(
    db
      .prepare("SELECT * FROM categories WHERE is_active = 1 ORDER BY display_order ASC, id ASC")
      .all()
  ) as unknown as CategoryRecord[];
}

export function getCategoryBySlug(slug: string): CategoryRecord | null {
  ensureDatabaseReady();
  const db = getDb();
  const row = db.prepare("SELECT * FROM categories WHERE slug = ?").get(slug);
  return row ? (plain(row) as unknown as CategoryRecord) : null;
}

export function getBreakingNews(): BreakingNewsRecord[] {
  ensureDatabaseReady();
  const db = getDb();
  return plain(
    db
      .prepare(
        `SELECT b.id, b.headline, b.article_id, a.slug AS article_slug, b.url, b.display_order, b.is_active
         FROM breaking_news b
         LEFT JOIN news_articles a ON b.article_id = a.id
         WHERE b.is_active = 1
         ORDER BY b.display_order ASC, b.id DESC`
      )
      .all()
  ) as unknown as BreakingNewsRecord[];
}

export function getFeaturedArticles(limit = 5): ArticleRecord[] {
  ensureDatabaseReady();
  const db = getDb();
  return plain(
    db
      .prepare(
        `${ARTICLE_SELECT}
         WHERE a.status = 'published' AND a.deleted_at IS NULL AND a.is_featured = 1
         ORDER BY a.published_at DESC
         LIMIT ?`
      )
      .all(limit)
  ) as unknown as ArticleRecord[];
}

export function getLatestArticles(limit = 10, offset = 0): ArticleRecord[] {
  ensureDatabaseReady();
  const db = getDb();
  return plain(
    db
      .prepare(
        `${ARTICLE_SELECT}
         WHERE a.status = 'published' AND a.deleted_at IS NULL
         ORDER BY a.published_at DESC
         LIMIT ? OFFSET ?`
      )
      .all(limit, offset)
  ) as unknown as ArticleRecord[];
}

export function getArticlesByRegion(region: string, limit = 6, offset = 0): ArticleRecord[] {
  ensureDatabaseReady();
  const db = getDb();
  return plain(
    db
      .prepare(
        `${ARTICLE_SELECT}
         WHERE a.status = 'published' AND a.deleted_at IS NULL AND a.region = ?
         ORDER BY a.published_at DESC
         LIMIT ? OFFSET ?`
      )
      .all(region, limit, offset)
  ) as unknown as ArticleRecord[];
}

export function getArticlesByCategorySlug(slug: string, limit = 12, offset = 0): ArticleRecord[] {
  ensureDatabaseReady();
  const db = getDb();
  return plain(
    db
      .prepare(
        `${ARTICLE_SELECT}
         WHERE a.status = 'published' AND a.deleted_at IS NULL AND c.slug = ?
         ORDER BY a.published_at DESC
         LIMIT ? OFFSET ?`
      )
      .all(slug, limit, offset)
  ) as unknown as ArticleRecord[];
}

export function getArticleBySlug(slug: string): ArticleRecord | null {
  ensureDatabaseReady();
  const db = getDb();
  const row = db
    .prepare(`${ARTICLE_SELECT} WHERE a.slug = ? AND a.deleted_at IS NULL`)
    .get(slug);
  return row ? (plain(row) as unknown as ArticleRecord) : null;
}

export function getArticleImages(articleId: number): Array<{ id: number; image_url: string; caption: string }> {
  ensureDatabaseReady();
  const db = getDb();
  return plain(
    db
      .prepare("SELECT id, image_url, caption FROM news_images WHERE article_id = ? ORDER BY display_order ASC")
      .all(articleId)
  ) as unknown as Array<{ id: number; image_url: string; caption: string }>;
}

export function getRelatedArticles(article: ArticleRecord, limit = 4): ArticleRecord[] {
  ensureDatabaseReady();
  const db = getDb();
  const explicit = plain(
    db
      .prepare(
        `${ARTICLE_SELECT}
         JOIN related_articles ra ON ra.related_article_id = a.id
         WHERE ra.article_id = ? AND a.status = 'published' AND a.deleted_at IS NULL
         LIMIT ?`
      )
      .all(article.id, limit)
  ) as unknown as ArticleRecord[];

  if (explicit.length >= limit) return explicit;

  const excludeIds = [article.id, ...explicit.map((e) => e.id)];
  const placeholders = excludeIds.map(() => "?").join(",");
  const more = plain(
    db
      .prepare(
        `${ARTICLE_SELECT}
         WHERE a.status = 'published' AND a.deleted_at IS NULL
           AND a.id NOT IN (${placeholders})
           AND (a.category_id = ? OR a.region = ?)
         ORDER BY (a.category_id = ?) DESC, a.published_at DESC
         LIMIT ?`
      )
      .all(
        ...excludeIds,
        article.category_id,
        article.region,
        article.category_id,
        limit - explicit.length
      )
  ) as unknown as ArticleRecord[];

  return [...explicit, ...more];
}

export function searchArticles(query: string, limit = 24): ArticleRecord[] {
  ensureDatabaseReady();
  const db = getDb();
  const q = `%${query.trim()}%`;
  return plain(
    db
      .prepare(
        `${ARTICLE_SELECT}
         WHERE a.status = 'published' AND a.deleted_at IS NULL
           AND (a.title LIKE ? OR a.summary LIKE ? OR a.content LIKE ? OR c.name LIKE ? OR c.name_te LIKE ? OR a.region LIKE ?)
         ORDER BY a.published_at DESC
         LIMIT ?`
      )
      .all(q, q, q, q, q, q, limit)
  ) as unknown as ArticleRecord[];
}

export function getVideos(categorySlug?: string, limit = 12): VideoRecord[] {
  ensureDatabaseReady();
  const db = getDb();
  if (categorySlug) {
    return plain(
      db
        .prepare(
          `SELECT v.*, COALESCE(c.name, 'Uncut') AS category_name, COALESCE(c.slug, 'uncut') AS category_slug
           FROM videos v
           LEFT JOIN categories c ON v.category_id = c.id
           WHERE v.is_published = 1 AND c.slug = ?
           ORDER BY v.published_at DESC
           LIMIT ?`
        )
        .all(categorySlug, limit)
    ) as unknown as VideoRecord[];
  }
  return plain(
    db
      .prepare(
        `SELECT v.*, COALESCE(c.name, 'Uncut') AS category_name, COALESCE(c.slug, 'uncut') AS category_slug
         FROM videos v
         LEFT JOIN categories c ON v.category_id = c.id
         WHERE v.is_published = 1
         ORDER BY v.is_featured DESC, v.published_at DESC
         LIMIT ?`
      )
      .all(limit)
  ) as unknown as VideoRecord[];
}

export function getVideoBySlug(slug: string): VideoRecord | null {
  ensureDatabaseReady();
  const db = getDb();
  const row = db
    .prepare(
      `SELECT v.*, COALESCE(c.name, 'Uncut') AS category_name, COALESCE(c.slug, 'uncut') AS category_slug
       FROM videos v
       LEFT JOIN categories c ON v.category_id = c.id
       WHERE v.slug = ?`
    )
    .get(slug);
  return row ? (plain(row) as unknown as VideoRecord) : null;
}

export function getActiveAds(placement?: string): AdvertisementRecord[] {
  ensureDatabaseReady();
  const db = getDb();
  if (placement) {
    return plain(
      db
        .prepare(
          `SELECT * FROM advertisements
           WHERE is_active = 1 AND placement = ?
           ORDER BY display_order ASC, id DESC`
        )
        .all(placement)
    ) as unknown as AdvertisementRecord[];
  }
  return plain(
    db
      .prepare("SELECT * FROM advertisements WHERE is_active = 1 ORDER BY display_order ASC, id DESC")
      .all()
  ) as unknown as AdvertisementRecord[];
}

export function getWebsitePage(slug: string): {
  id: number;
  slug: string;
  title: string;
  title_te: string;
  content: string;
  seo_title: string;
  seo_description: string;
  updated_at: string;
} | null {
  ensureDatabaseReady();
  const db = getDb();
  const row = db.prepare("SELECT * FROM website_pages WHERE slug = ?").get(slug);
  return row
    ? (plain(row) as unknown as {
        id: number;
        slug: string;
        title: string;
        title_te: string;
        content: string;
        seo_title: string;
        seo_description: string;
        updated_at: string;
      })
    : null;
}
