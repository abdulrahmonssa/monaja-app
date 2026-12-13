import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";
import { and, eq, gt, isNull } from "drizzle-orm";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getDb } from "@/server/db";
import { admins, adminSessions } from "@/server/db/schema";

const sessionCookieName = "munajat_admin_session";
const sessionDurationMs = 7 * 24 * 60 * 60 * 1000;

export interface CurrentAdmin {
  id: string;
  sessionId: string;
  email: string;
  name: string | null;
  role: "admin" | "editor";
}

function sessionSecret() {
  const secret = process.env.SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("SESSION_SECRET must be configured with at least 32 characters before using admin authentication.");
  }

  return secret;
}

function hashSessionToken(token: string) {
  return createHash("sha256").update(`${token}.${sessionSecret()}`).digest("hex");
}

export async function createAdminSession(adminId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + sessionDurationMs);
  const db = getDb();

  await db.insert(adminSessions).values({
    adminId,
    tokenHash: hashSessionToken(token),
    expiresAt,
  });

  const cookieStore = await cookies();
  cookieStore.set(sessionCookieName, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    expires: expiresAt,
    path: "/",
  });
}

export const getCurrentAdmin = cache(async (): Promise<CurrentAdmin | null> => {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;

  if (!token) {
    return null;
  }

  const db = getDb();
  const [session] = await db
    .select({
      id: admins.id,
      sessionId: adminSessions.id,
      email: admins.email,
      name: admins.name,
      role: admins.role,
    })
    .from(adminSessions)
    .innerJoin(admins, eq(adminSessions.adminId, admins.id))
    .where(
      and(
        eq(adminSessions.tokenHash, hashSessionToken(token)),
        gt(adminSessions.expiresAt, new Date()),
        isNull(adminSessions.revokedAt),
        eq(admins.isActive, true),
      ),
    )
    .limit(1);

  return session ?? null;
});

export async function requireAdmin() {
  const admin = await getCurrentAdmin();

  if (!admin) {
    redirect("/admin/login");
  }

  return admin;
}

export async function destroyAdminSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(sessionCookieName)?.value;

  if (token) {
    const db = getDb();
    await db
      .update(adminSessions)
      .set({ revokedAt: new Date() })
      .where(eq(adminSessions.tokenHash, hashSessionToken(token)));
  }

  cookieStore.delete(sessionCookieName);
}
