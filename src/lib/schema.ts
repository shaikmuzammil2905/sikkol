import { getDb, isDbInitialized, markDbInitialized } from "./db";
import { seedDatabase } from "./seed";

export function ensureDatabaseReady(): void {
  if (isDbInitialized()) return;

  const db = getDb();

  db.exec(`
    CREATE TABLE IF NOT EXISTS roles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL UNIQUE,
      description TEXT DEFAULT '',
      permissions_json TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      role_id INTEGER NOT NULL,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (role_id) REFERENCES roles(id)
    );

    CREATE TABLE IF NOT EXISTS reporters (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER UNIQUE,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      phone TEXT DEFAULT '',
      bio TEXT DEFAULT '',
      profile_image TEXT DEFAULT '',
      assigned_categories TEXT NOT NULL DEFAULT '[]',
      permissions TEXT NOT NULL DEFAULT '["create_news","edit_own_news"]',
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS categories (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      name_te TEXT NOT NULL DEFAULT '',
      slug TEXT NOT NULL UNIQUE,
      icon TEXT NOT NULL DEFAULT 'newspaper',
      image_url TEXT DEFAULT '',
      description TEXT DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      show_in_nav INTEGER NOT NULL DEFAULT 1,
      show_on_home INTEGER NOT NULL DEFAULT 1,
      seo_title TEXT DEFAULT '',
      seo_description TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS news_articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      summary TEXT NOT NULL DEFAULT '',
      content TEXT NOT NULL DEFAULT '',
      featured_image TEXT DEFAULT '',
      video_url TEXT DEFAULT '',
      category_id INTEGER NOT NULL,
      region TEXT NOT NULL DEFAULT 'srikakulam',
      reporter_id INTEGER,
      status TEXT NOT NULL DEFAULT 'published' CHECK(status IN ('draft','published','unpublished')),
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_breaking INTEGER NOT NULL DEFAULT 0,
      views INTEGER NOT NULL DEFAULT 0,
      seo_title TEXT DEFAULT '',
      seo_description TEXT DEFAULT '',
      seo_keywords TEXT DEFAULT '',
      published_at TEXT NOT NULL DEFAULT (datetime('now')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      deleted_at TEXT DEFAULT NULL,
      FOREIGN KEY (category_id) REFERENCES categories(id),
      FOREIGN KEY (reporter_id) REFERENCES reporters(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS news_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      article_id INTEGER NOT NULL,
      image_url TEXT NOT NULL,
      caption TEXT DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (article_id) REFERENCES news_articles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS related_articles (
      article_id INTEGER NOT NULL,
      related_article_id INTEGER NOT NULL,
      PRIMARY KEY (article_id, related_article_id),
      FOREIGN KEY (article_id) REFERENCES news_articles(id) ON DELETE CASCADE,
      FOREIGN KEY (related_article_id) REFERENCES news_articles(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS breaking_news (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      headline TEXT NOT NULL,
      article_id INTEGER,
      url TEXT DEFAULT '',
      display_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (article_id) REFERENCES news_articles(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS videos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      slug TEXT NOT NULL UNIQUE,
      description TEXT DEFAULT '',
      youtube_url TEXT DEFAULT '',
      video_file_url TEXT DEFAULT '',
      thumbnail_url TEXT DEFAULT '',
      category_id INTEGER,
      duration TEXT NOT NULL DEFAULT '05:00',
      is_featured INTEGER NOT NULL DEFAULT 0,
      is_published INTEGER NOT NULL DEFAULT 1,
      views INTEGER NOT NULL DEFAULT 0,
      published_at TEXT NOT NULL DEFAULT (datetime('now')),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS advertisements (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      image_url TEXT NOT NULL DEFAULT '',
      link_url TEXT DEFAULT '',
      placement TEXT NOT NULL DEFAULT 'homepage' CHECK(placement IN ('homepage','sidebar','category','article','video','header')),
      display_order INTEGER NOT NULL DEFAULT 0,
      is_active INTEGER NOT NULL DEFAULT 1,
      start_date TEXT DEFAULT '',
      end_date TEXT DEFAULT '',
      clicks INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS enquiries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      type TEXT NOT NULL DEFAULT 'advertise' CHECK(type IN ('advertise','contact')),
      name TEXT NOT NULL,
      company_name TEXT DEFAULT '',
      phone TEXT NOT NULL,
      email TEXT NOT NULL DEFAULT '',
      ad_type TEXT DEFAULT '',
      message TEXT NOT NULL DEFAULT '',
      status TEXT NOT NULL DEFAULT 'new' CHECK(status IN ('new','in_progress','resolved')),
      internal_notes TEXT DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS website_pages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      title TEXT NOT NULL,
      title_te TEXT DEFAULT '',
      content TEXT NOT NULL DEFAULT '',
      seo_title TEXT DEFAULT '',
      seo_description TEXT DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS grievance_details (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      officer_name TEXT NOT NULL DEFAULT '',
      designation TEXT NOT NULL DEFAULT '',
      phone TEXT NOT NULL DEFAULT '',
      email TEXT NOT NULL DEFAULT '',
      address TEXT NOT NULL DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS seo_metadata (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      page_key TEXT NOT NULL UNIQUE,
      meta_title TEXT NOT NULL DEFAULT '',
      meta_description TEXT NOT NULL DEFAULT '',
      meta_keywords TEXT DEFAULT '',
      og_image TEXT DEFAULT '',
      canonical_url TEXT DEFAULT '',
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS website_settings (
      id INTEGER PRIMARY KEY CHECK (id = 1),
      site_name TEXT NOT NULL DEFAULT 'SIKKOL EXPRESS',
      tagline_te TEXT NOT NULL DEFAULT 'అత్యంత వేగవంతమైన వార్తలు',
      logo_url TEXT NOT NULL DEFAULT '/images/sikkol-logo.svg',
      contact_phone TEXT NOT NULL DEFAULT '9082645922',
      contact_email TEXT NOT NULL DEFAULT 'contact@sikkolexpress.in',
      advertise_email TEXT NOT NULL DEFAULT 'advertise@sikkolexpress.in',
      website_url TEXT NOT NULL DEFAULT 'https://www.sikkolexpress.in',
      location_label TEXT NOT NULL DEFAULT 'Srikakulam, Andhra Pradesh',
      footer_description TEXT NOT NULL DEFAULT 'A Digital News Platform for Srikakulam, Andhra Pradesh & Nationwide Updates.',
      copyright_text TEXT NOT NULL DEFAULT '© 2026 Sikkol Express. All Rights Reserved.',
      youtube_url TEXT DEFAULT 'https://youtube.com',
      facebook_url TEXT DEFAULT 'https://facebook.com',
      instagram_url TEXT DEFAULT 'https://instagram.com',
      x_url TEXT DEFAULT 'https://x.com',
      whatsapp_url TEXT DEFAULT 'https://wa.me/919082645922',
      telegram_url TEXT DEFAULT 'https://t.me',
      ticker_enabled INTEGER NOT NULL DEFAULT 1,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS media_files (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      original_name TEXT NOT NULL,
      mime_type TEXT NOT NULL,
      size_bytes INTEGER NOT NULL,
      url TEXT NOT NULL,
      category TEXT NOT NULL DEFAULT 'general',
      uploaded_by INTEGER,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_articles_slug ON news_articles(slug);
    CREATE INDEX IF NOT EXISTS idx_articles_status ON news_articles(status, published_at DESC);
    CREATE INDEX IF NOT EXISTS idx_articles_category ON news_articles(category_id, status);
    CREATE INDEX IF NOT EXISTS idx_articles_region ON news_articles(region, status);
    CREATE INDEX IF NOT EXISTS idx_videos_slug ON videos(slug);
    CREATE INDEX IF NOT EXISTS idx_enquiries_status ON enquiries(status, created_at DESC);
  `);

  seedDatabase(db);

  // Idempotent migration: upgrade legacy placeholder .svg paths to AI-generated .jpg photos
  const jpgReplacements = [
    ["coastal-srikakulam.svg", "coastal-srikakulam.jpg"],
    ["ap-politics.svg", "ap-politics.jpg"],
    ["weather-rain.svg", "weather-rain.jpg"],
    ["fishermen-srikakulam.svg", "fishermen-srikakulam.jpg"],
    ["roads-infra.svg", "roads-infra.jpg"],
    ["tech-ai.svg", "tech-ai.jpg"],
    ["parliament-india.svg", "parliament-india.jpg"],
    ["isro-launch.svg", "isro-launch.jpg"],
    ["cricket-sports.svg", "cricket-sports.jpg"],
    ["crime-police.svg", "crime-police.jpg"],
    ["advertise-banner.svg", "advertise-banner.jpg"],
  ];
  for (const [oldName, newName] of jpgReplacements) {
    db.prepare("UPDATE news_articles SET featured_image = REPLACE(featured_image, ?, ?) WHERE featured_image LIKE ?").run(
      oldName,
      newName,
      `%${oldName}%`
    );
    db.prepare("UPDATE videos SET thumbnail_url = REPLACE(thumbnail_url, ?, ?) WHERE thumbnail_url LIKE ?").run(
      oldName,
      newName,
      `%${oldName}%`
    );
    db.prepare("UPDATE advertisements SET image_url = REPLACE(image_url, ?, ?) WHERE image_url LIKE ?").run(
      oldName,
      newName,
      `%${oldName}%`
    );
  }

  markDbInitialized();
}
