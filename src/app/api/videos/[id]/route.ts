import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";
import { getSessionFromRequest } from "@/lib/auth";

export async function PUT(
  req: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const { id } = await context.params;
  const body = await req.json();
  ensureDatabaseReady();
  const db = getDb();

  db.prepare(
    `UPDATE videos SET
      title = COALESCE(?, title),
      description = COALESCE(?, description),
      youtube_url = COALESCE(?, youtube_url),
      video_file_url = COALESCE(?, video_file_url),
      thumbnail_url = COALESCE(?, thumbnail_url),
      category_id = ?,
      duration = COALESCE(?, duration),
      is_featured = COALESCE(?, is_featured),
      is_published = COALESCE(?, is_published),
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    body.title ?? null,
    body.description ?? null,
    body.youtube_url ?? null,
    body.video_file_url ?? null,
    body.thumbnail_url ?? null,
    body.category_id ? Number(body.category_id) : null,
    body.duration ?? null,
    body.is_featured !== undefined ? (body.is_featured ? 1 : 0) : null,
    body.is_published !== undefined ? (body.is_published ? 1 : 0) : null,
    Number(id)
  );

  const item = db.prepare("SELECT * FROM videos WHERE id = ?").get(Number(id));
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
  ensureDatabaseReady();
  const db = getDb();
  db.prepare("DELETE FROM videos WHERE id = ?").run(Number(id));
  return NextResponse.json({ success: true });
}
