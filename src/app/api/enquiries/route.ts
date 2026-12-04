import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";
import { getSessionFromRequest } from "@/lib/auth";
import { checkRateLimit } from "@/lib/utils";

const enquirySchema = z.object({
  type: z.enum(["advertise", "contact"]).default("advertise"),
  name: z.string().min(2, "Name is required"),
  company_name: z.string().default(""),
  phone: z.string().min(7, "Valid phone number is required"),
  email: z.string().email("Valid email is required").or(z.literal("")),
  ad_type: z.string().default(""),
  message: z.string().min(5, "Message must be at least 5 characters"),
});

export async function GET(req: NextRequest) {
  const session = await getSessionFromRequest(req);
  if (!session || session.role !== "admin") {
    return NextResponse.json({ error: "Admin access required" }, { status: 403 });
  }

  ensureDatabaseReady();
  const db = getDb();
  const { searchParams } = new URL(req.url);
  const status = searchParams.get("status");
  const q = searchParams.get("q");

  const where: string[] = [];
  const params: string[] = [];

  if (status && status !== "all") {
    where.push("status = ?");
    params.push(status);
  }
  if (q && q.trim()) {
    const like = `%${q.trim()}%`;
    where.push("(name LIKE ? OR company_name LIKE ? OR phone LIKE ? OR email LIKE ? OR message LIKE ?)");
    params.push(like, like, like, like, like);
  }

  const whereSql = where.length ? `WHERE ${where.join(" AND ")}` : "";
  const items = db
    .prepare(`SELECT * FROM enquiries ${whereSql} ORDER BY created_at DESC`)
    .all(...params);

  return NextResponse.json({ items });
}

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for") || "local";
  if (!checkRateLimit(`enquiry:${ip}`, 10, 60_000)) {
    return NextResponse.json(
      { error: "Too many submissions. Please try again shortly." },
      { status: 429 }
    );
  }

  try {
    const body = await req.json();
    const parsed = enquirySchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Invalid form data" },
        { status: 400 }
      );
    }

    ensureDatabaseReady();
    const db = getDb();
    const d = parsed.data;
    const res = db
      .prepare(
        `INSERT INTO enquiries (type, name, company_name, phone, email, ad_type, message, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, 'new')`
      )
      .run(d.type, d.name, d.company_name, d.phone, d.email, d.ad_type, d.message);

    return NextResponse.json(
      { success: true, id: Number(res.lastInsertRowid) },
      { status: 201 }
    );
  } catch (err) {
    console.error("Enquiry submit error:", err);
    return NextResponse.json({ error: "Failed to submit enquiry" }, { status: 500 });
  }
}
