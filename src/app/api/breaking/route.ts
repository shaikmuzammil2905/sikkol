import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";
import { getSessionFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  ensureDatabaseReady();
  const db = getDb();
  const all = new URL(req.url).searchParams.get("all") === "1";
  const session = all ? await getSessionFromRequest(req) : null;

  const items = db
    .prepare(
      `SELECT b.*, a.slug AS article_slug
       FROM breaking_news b
       LEFT JOIN news_articles a ON b.article_id = a.id
       ${session && all ? "" : "WHERE b.is_active = 1"}
       ORDER BY b.display_order ASC, b.id DESC`
    )
    .all();

  const settings = db.prepare("SELECT ticker_enabled FROM website_settings WHERE id = 1").get() as {
    ticker_enabled: number;
  };

  return NextResponse.json({ items, ticker_enabled: settings?.ticker_enabled ?? 1 });
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  if (!body.headline?.trim()) {
    return NextResponse.json({ error: "Headline is required" }, { status: 400 });
  }

  ensureDatabaseReady();
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO breaking_news (headline, article_id, url, display_order, is_active)
       VALUES (?, ?, ?, ?, ?)`
    )
    .run(
      body.headline.trim(),
      body.article_id ? Number(body.article_id) : null,
      body.url || "",
      Number(body.display_order || 1),
      body.is_active !== false ? 1 : 0
    );

  const item = db.prepare("SELECT * FROM breaking_news WHERE id = ?").get(Number(res.lastInsertRowid));
  return NextResponse.json({ item }, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();
  ensureDatabaseReady();
  const db = getDb();

  if (body.ticker_enabled !== undefined && !body.id) {
    db.prepare("UPDATE website_settings SET ticker_enabled = ? WHERE id = 1").run(
      body.ticker_enabled ? 1 : 0
    );
    return NextResponse.json({ success: true });
  }

  db.prepare(
    `UPDATE breaking_news SET
      headline = COALESCE(?, headline),
      article_id = ?,
      url = COALESCE(?, url),
      display_order = COALESCE(?, display_order),
      is_active = COALESCE(?, is_active),
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    body.headline ?? null,
    body.article_id !== undefined ? (body.article_id ? Number(body.article_id) : null) : null,
    body.url ?? null,
    body.display_order !== undefined ? Number(body.display_order) : null,
    body.is_active !== undefined ? (body.is_active ? 1 : 0) : null,
    Number(body.id)
  );

  const item = db.prepare("SELECT * FROM breaking_news WHERE id = ?").get(Number(body.id));
  return NextResponse.json({ item });
}

export async function DELETE(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const id = Number(new URL(req.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  ensureDatabaseReady();
  const db = getDb();
  db.prepare("DELETE FROM breaking_news WHERE id = ?").run(id);
  return NextResponse.json({ success: true });
}
