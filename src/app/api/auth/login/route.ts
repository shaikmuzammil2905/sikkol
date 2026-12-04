import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { ensureDatabaseReady } from "@/lib/schema";
import { COOKIE_NAME, createSessionToken } from "@/lib/auth";
import { checkRateLimit } from "@/lib/utils";

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const ip = req.headers.get("x-forwarded-for") || "local";
    if (!checkRateLimit(`login:${ip}`, 15, 60_000)) {
      return NextResponse.json(
        { error: "Too many login attempts. Please wait a minute." },
        { status: 429 }
      );
    }

    const body = await req.json();
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Valid email and password are required." }, { status: 400 });
    }

    ensureDatabaseReady();
    const db = getDb();

    const user = db
      .prepare(
        `SELECT u.id, u.name, u.email, u.password_hash, u.is_active, r.name AS role, r.permissions_json
         FROM users u
         JOIN roles r ON u.role_id = r.id
         WHERE LOWER(u.email) = LOWER(?)`
      )
      .get(parsed.data.email) as
      | {
          id: number;
          name: string;
          email: string;
          password_hash: string;
          is_active: number;
          role: string;
          permissions_json: string;
        }
      | undefined;

    if (!user || !bcrypt.compareSync(parsed.data.password, user.password_hash)) {
      return NextResponse.json({ error: "Invalid email or password." }, { status: 401 });
    }

    if (user.is_active !== 1) {
      return NextResponse.json({ error: "Your account has been deactivated." }, { status: 403 });
    }

    const reporter = db
      .prepare("SELECT id, permissions FROM reporters WHERE user_id = ?")
      .get(user.id) as { id: number; permissions: string } | undefined;

    let permissions: string[] = [];
    try {
      permissions = JSON.parse(reporter?.permissions || user.permissions_json || "[]");
    } catch {
      permissions = [];
    }

    const sessionUser = {
      userId: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      permissions,
      reporterId: reporter?.id ?? null,
    };

    const token = await createSessionToken(sessionUser);
    const res = NextResponse.json({ user: sessionUser });
    res.cookies.set(COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return res;
  } catch (err) {
    console.error("Login error:", err);
    return NextResponse.json({ error: "Authentication failed." }, { status: 500 });
  }
}
