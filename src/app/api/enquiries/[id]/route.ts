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
    `UPDATE enquiries SET
      status = COALESCE(?, status),
      internal_notes = COALESCE(?, internal_notes),
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(body.status ?? null, body.internal_notes ?? null, Number(id));

  const item = db.prepare("SELECT * FROM enquiries WHERE id = ?").get(Number(id));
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
  db.prepare("DELETE FROM enquiries WHERE id = ?").run(Number(id));
  return NextResponse.json({ success: true });
}
