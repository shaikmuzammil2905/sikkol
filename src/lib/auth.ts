import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { NextRequest } from "next/server";
import { getDb } from "./db";
import { ensureDatabaseReady } from "./schema";

export interface SessionUser {
  userId: number;
  email: string;
  name: string;
  role: string;
  permissions: string[];
  reporterId?: number | null;
}

const COOKIE_NAME = "sikkol_session";

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || "sikkol-express-fallback-dev-secret-change-me";
  return new TextEncoder().encode(secret);
}

export async function createSessionToken(user: SessionUser): Promise<string> {
  return await new SignJWT({
    userId: user.userId,
    email: user.email,
    name: user.name,
    role: user.role,
    permissions: user.permissions,
    reporterId: user.reporterId ?? null,
  })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    return {
      userId: Number(payload.userId),
      email: String(payload.email),
      name: String(payload.name),
      role: String(payload.role),
      permissions: Array.isArray(payload.permissions) ? (payload.permissions as string[]) : [],
      reporterId: payload.reporterId ? Number(payload.reporterId) : null,
    };
  } catch {
    return null;
  }
}

export async function getSessionFromCookies(): Promise<SessionUser | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await verifySessionToken(token);
  if (!session) return null;

  ensureDatabaseReady();
  const db = getDb();
  const dbUser = db
    .prepare("SELECT is_active FROM users WHERE id = ?")
    .get(session.userId) as { is_active: number } | undefined;
  if (!dbUser || dbUser.is_active !== 1) return null;

  return session;
}

export async function getSessionFromRequest(req: NextRequest): Promise<SessionUser | null> {
  const token = req.cookies.get(COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await verifySessionToken(token);
  if (!session) return null;

  ensureDatabaseReady();
  const db = getDb();
  const dbUser = db
    .prepare("SELECT is_active FROM users WHERE id = ?")
    .get(session.userId) as { is_active: number } | undefined;
  if (!dbUser || dbUser.is_active !== 1) return null;

  return session;
}

export function hasPermission(user: SessionUser | null, perm: string): boolean {
  if (!user) return false;
  if (user.role === "admin" || user.permissions.includes("*")) return true;
  return user.permissions.includes(perm);
}

export function isAdmin(user: SessionUser | null): boolean {
  return Boolean(user && user.role === "admin");
}

export { COOKIE_NAME };
