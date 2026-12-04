import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";
import { getSessionFromRequest } from "@/lib/auth";

export async function GET() {
  ensureDatabaseReady();
  const db = getDb();
  const item = db.prepare("SELECT * FROM website_settings WHERE id = 1").get();
  return NextResponse.json({ item });
}

export async function PUT(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  ensureDatabaseReady();
  const db = getDb();

  db.prepare(
    `UPDATE website_settings SET
      site_name = COALESCE(?, site_name),
      tagline_te = COALESCE(?, tagline_te),
      logo_url = COALESCE(?, logo_url),
      contact_phone = COALESCE(?, contact_phone),
      contact_email = COALESCE(?, contact_email),
      advertise_email = COALESCE(?, advertise_email),
      website_url = COALESCE(?, website_url),
      location_label = COALESCE(?, location_label),
      footer_description = COALESCE(?, footer_description),
      copyright_text = COALESCE(?, copyright_text),
      youtube_url = COALESCE(?, youtube_url),
      facebook_url = COALESCE(?, facebook_url),
      instagram_url = COALESCE(?, instagram_url),
      x_url = COALESCE(?, x_url),
      whatsapp_url = COALESCE(?, whatsapp_url),
      telegram_url = COALESCE(?, telegram_url),
      ticker_enabled = COALESCE(?, ticker_enabled),
      updated_at = datetime('now')
     WHERE id = 1`
  ).run(
    body.site_name ?? null,
    body.tagline_te ?? null,
    body.logo_url ?? null,
    body.contact_phone ?? null,
    body.contact_email ?? null,
    body.advertise_email ?? null,
    body.website_url ?? null,
    body.location_label ?? null,
    body.footer_description ?? null,
    body.copyright_text ?? null,
    body.youtube_url ?? null,
    body.facebook_url ?? null,
    body.instagram_url ?? null,
    body.x_url ?? null,
    body.whatsapp_url ?? null,
    body.telegram_url ?? null,
    body.ticker_enabled !== undefined ? (body.ticker_enabled ? 1 : 0) : null
  );

  const item = db.prepare("SELECT * FROM website_settings WHERE id = 1").get();
  return NextResponse.json({ item });
}
