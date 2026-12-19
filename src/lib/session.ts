// Signed-cookie sessions. The cookie holds the user id plus an HMAC signature,
// so it can't be edited by hand. Set AUTH_SECRET in .env.local for real use.
import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/lib/auth";
import { getUserById } from "@/lib/users";
import type { User } from "@/types";

const SECRET = process.env.AUTH_SECRET ?? "dev-only-secret-change-me";
export const SESSION_MAX_AGE = 60 * 60 * 24 * 7; // seconds

const sign = (payload: string) => createHmac("sha256", SECRET).update(payload).digest("base64url");

export function createSessionToken(userId: string): string {
  const payload = Buffer.from(
    JSON.stringify({ uid: userId, exp: Date.now() + SESSION_MAX_AGE * 1000 }),
  ).toString("base64url");
  return `${payload}.${sign(payload)}`;
}

function readToken(token: string): string | null {
  const [payload, signature] = token.split(".");
  if (!payload || !signature) return null;
  const given = Buffer.from(signature);
  const expected = Buffer.from(sign(payload));
  if (given.length != expected.length || !timingSafeEqual(given, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    if (typeof data.uid != "string" || typeof data.exp != "number" || data.exp < Date.now()) {
      return null;
    }
    return data.uid;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<User | null> {
  const token = (await cookies()).get(SESSION_COOKIE)?.value;
  const userId = token ? readToken(token) : null;
  return userId ? ((await getUserById(userId)) ?? null) : null;
}

export async function requireUser(): Promise<User> {
  const user = await getCurrentUser();
  if (!user) redirect("/login");
  return user;
}

export async function requireAdmin(): Promise<User> {
  const user = await requireUser();
  if (user.role != "admin") redirect("/dashboard");
  return user;
}
