import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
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
  const items = db
    .prepare(
      `SELECT r.*, (SELECT COUNT(*) FROM news_articles a WHERE a.reporter_id = r.id AND a.deleted_at IS NULL) AS article_count
       FROM reporters r
       ORDER BY r.id DESC`
    )
    .all();

  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  if (!body.name?.trim() || !body.email?.trim() || !body.password?.trim()) {
    return NextResponse.json(
      { error: "Name, email, and initial password are required" },
      { status: 400 }
    );
  }

  ensureDatabaseReady();
  const db = getDb();

  const existing = db
    .prepare("SELECT id FROM users WHERE LOWER(email) = LOWER(?)")
    .get(body.email.trim());
  if (existing) {
    return NextResponse.json({ error: "Email already exists" }, { status: 409 });
  }

  const reporterRole = db
    .prepare("SELECT id FROM roles WHERE name = 'reporter'")
    .get() as { id: number };
  const hash = bcrypt.hashSync(body.password, 10);

  const userRes = db
    .prepare(
      "INSERT INTO users (name, email, password_hash, role_id, is_active) VALUES (?, ?, ?, ?, 1)"
    )
    .run(body.name.trim(), body.email.trim(), hash, reporterRole.id);

  const userId = Number(userRes.lastInsertRowid);
  const categoriesJson = JSON.stringify(
    Array.isArray(body.assigned_categories) ? body.assigned_categories : []
  );
  const permsJson = JSON.stringify(
    Array.isArray(body.permissions) ? body.permissions : ["create_news", "edit_own_news"]
  );

  const repRes = db
    .prepare(
      `INSERT INTO reporters (user_id, name, email, phone, bio, profile_image, assigned_categories, permissions, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`
    )
    .run(
      userId,
      body.name.trim(),
      body.email.trim(),
      body.phone || "",
      body.bio || "",
      body.profile_image || "",
      categoriesJson,
      permsJson
    );

  const item = db
    .prepare("SELECT * FROM reporters WHERE id = ?")
    .get(Number(repRes.lastInsertRowid));
  return NextResponse.json({ item }, { status: 201 });
}
