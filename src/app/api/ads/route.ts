import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";
import { getSessionFromRequest } from "@/lib/auth";

export async function GET(req: NextRequest) {
  ensureDatabaseReady();
  const db = getDb();
  const { searchParams } = new URL(req.url);
  const placement = searchParams.get("placement");
  const all = searchParams.get("all") === "1";
  const session = all ? await getSessionFromRequest(req) : null;

  const where: string[] = [];
  const params: string[] = [];

  if (!all || !session) {
    where.push("is_active = 1");
  }
  if (placement) {
    where.push("placement = ?");
    params.push(placement);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const items = db
    .prepare(`SELECT * FROM advertisements ${whereSql} ORDER BY display_order ASC, id DESC`)
    .all(...params);

  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  const body = await req.json();
  if (!body.title?.trim()) {
    return NextResponse.json({ error: "Advertisement title is required" }, { status: 400 });
  }

  ensureDatabaseReady();
  const db = getDb();
  const res = db
    .prepare(
      `INSERT INTO advertisements (title, image_url, link_url, placement, display_order, is_active, start_date, end_date)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .run(
      body.title.trim(),
      body.image_url || "/images/news/advertise-banner.svg",
      body.link_url || "/advertise",
      body.placement || "homepage",
      Number(body.display_order || 1),
      body.is_active !== false ? 1 : 0,
      body.start_date || "",
      body.end_date || ""
    );

  const item = db
    .prepare("SELECT * FROM advertisements WHERE id = ?")
    .get(Number(res.lastInsertRowid));
  return NextResponse.json({ item }, { status: 201 });
}
