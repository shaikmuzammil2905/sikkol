import { NextRequest, NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";
import { getSessionFromRequest } from "@/lib/auth";

export async function GET() {
  ensureDatabaseReady();
  const db = getDb();
  const item = db.prepare("SELECT * FROM grievance_details WHERE id = 1").get();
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
    `UPDATE grievance_details SET
      officer_name = COALESCE(?, officer_name),
      designation = COALESCE(?, designation),
      phone = COALESCE(?, phone),
      email = COALESCE(?, email),
      address = COALESCE(?, address),
      updated_at = datetime('now')
     WHERE id = 1`
  ).run(
    body.officer_name ?? null,
    body.designation ?? null,
    body.phone ?? null,
    body.email ?? null,
    body.address ?? null
  );

  const item = db.prepare("SELECT * FROM grievance_details WHERE id = 1").get();
  return NextResponse.json({ item });
}
