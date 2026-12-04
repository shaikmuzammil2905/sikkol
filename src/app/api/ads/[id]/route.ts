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
    `UPDATE advertisements SET
      title = COALESCE(?, title),
      image_url = COALESCE(?, image_url),
      link_url = COALESCE(?, link_url),
      placement = COALESCE(?, placement),
      display_order = COALESCE(?, display_order),
      is_active = COALESCE(?, is_active),
      start_date = COALESCE(?, start_date),
      end_date = COALESCE(?, end_date),
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    body.title ?? null,
    body.image_url ?? null,
    body.link_url ?? null,
    body.placement ?? null,
    body.display_order !== undefined ? Number(body.display_order) : null,
    body.is_active !== undefined ? (body.is_active ? 1 : 0) : null,
    body.start_date ?? null,
    body.end_date ?? null,
    Number(id)
  );

  const item = db.prepare("SELECT * FROM advertisements WHERE id = ?").get(Number(id));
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
  db.prepare("DELETE FROM advertisements WHERE id = ?").run(Number(id));
  return NextResponse.json({ success: true });
}
