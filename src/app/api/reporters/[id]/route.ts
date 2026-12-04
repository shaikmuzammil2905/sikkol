import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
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
  const repId = Number(id);
  const body = await req.json();

  ensureDatabaseReady();
  const db = getDb();

  const existing = db.prepare("SELECT * FROM reporters WHERE id = ?").get(repId) as
    | { id: number; user_id: number | null }
    | undefined;
  if (!existing) {
    return NextResponse.json({ error: "Reporter not found" }, { status: 404 });
  }

  db.prepare(
    `UPDATE reporters SET
      name = COALESCE(?, name),
      email = COALESCE(?, email),
      phone = COALESCE(?, phone),
      bio = COALESCE(?, bio),
      profile_image = COALESCE(?, profile_image),
      assigned_categories = COALESCE(?, assigned_categories),
      permissions = COALESCE(?, permissions),
      is_active = COALESCE(?, is_active),
      updated_at = datetime('now')
     WHERE id = ?`
  ).run(
    body.name ?? null,
    body.email ?? null,
    body.phone ?? null,
    body.bio ?? null,
    body.profile_image ?? null,
    Array.isArray(body.assigned_categories) ? JSON.stringify(body.assigned_categories) : null,
    Array.isArray(body.permissions) ? JSON.stringify(body.permissions) : null,
    body.is_active !== undefined ? (body.is_active ? 1 : 0) : null,
    repId
  );

  if (existing.user_id) {
    db.prepare(
      `UPDATE users SET
        name = COALESCE(?, name),
        email = COALESCE(?, email),
        is_active = COALESCE(?, is_active),
        updated_at = datetime('now')
       WHERE id = ?`
    ).run(
      body.name ?? null,
      body.email ?? null,
      body.is_active !== undefined ? (body.is_active ? 1 : 0) : null,
      existing.user_id
    );

    if (body.password && body.password.trim().length >= 6) {
      const hash = bcrypt.hashSync(body.password.trim(), 10);
      db.prepare("UPDATE users SET password_hash = ? WHERE id = ?").run(hash, existing.user_id);
    }
  }

  const item = db.prepare("SELECT * FROM reporters WHERE id = ?").get(repId);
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
  const repId = Number(id);
  ensureDatabaseReady();
  const db = getDb();

  const existing = db
    .prepare("SELECT user_id FROM reporters WHERE id = ?")
    .get(repId) as { user_id: number | null } | undefined;

  db.prepare("UPDATE reporters SET is_active = 0 WHERE id = ?").run(repId);
  if (existing?.user_id) {
    db.prepare("UPDATE users SET is_active = 0 WHERE id = ?").run(existing.user_id);
  }
  return NextResponse.json({ success: true });
}
