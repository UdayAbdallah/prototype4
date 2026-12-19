// User accounts, stored through src/lib/store.ts. The admin is seeded from code/env
// (ADMIN_EMAIL, ADMIN_PASSWORD, ADMIN_NAME) so login works even where files can't be written.
import { randomBytes, randomUUID, scryptSync, timingSafeEqual } from "crypto";
import { MOCK_USER } from "@/lib/auth";
import { readAll, writeAll } from "@/lib/store";
import type { NotificationPrefs, StoredUser, User, UserRole } from "@/types";

const COLLECTION = "users";
export const DEFAULT_PREFS: NotificationPrefs = {
  email: true,
  taskReminders: true,
  dealUpdates: true,
  weeklyDigest: false,
};

function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(password, salt, 64).toString("hex")}`;
}

function checkPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const a = Buffer.from(hash, "hex");
  const b = scryptSync(password, salt, 64);
  return a.length == b.length && timingSafeEqual(a, b);
}

const toUser = (u: StoredUser): User => ({
  id: u.id,
  name: u.name,
  email: u.email,
  role: u.role,
  createdAt: u.createdAt,
  prefs: { ...DEFAULT_PREFS, ...u.prefs },
});

const load = () =>
  readAll<StoredUser>(COLLECTION, () => [
    {
      id: "admin", // fixed id so sessions stay valid across server instances
      name: process.env.ADMIN_NAME ?? MOCK_USER.name,
      email: (process.env.ADMIN_EMAIL ?? MOCK_USER.email).toLowerCase(),
      role: "admin",
      createdAt: "2026-01-01T00:00:00.000Z",
      prefs: DEFAULT_PREFS,
      passwordHash: hashPassword(process.env.ADMIN_PASSWORD ?? MOCK_USER.password),
    },
  ]);

export async function getUsers(): Promise<User[]> {
  return (await load()).map(toUser);
}

export async function getUserById(id: string): Promise<User | undefined> {
  const user = (await load()).find((u) => u.id == id);
  return user && toUser(user);
}

export async function verifyUser(email: string, password: string): Promise<User | null> {
  const user = (await load()).find((u) => u.email == email.trim().toLowerCase());
  return user && checkPassword(password, user.passwordHash) ? toUser(user) : null;
}

export async function createUser(input: {
  name: string;
  email: string;
  password: string;
  role: UserRole;
}): Promise<{ user: User } | { error: string }> {
  const users = await load();
  const email = input.email.trim().toLowerCase();
  if (users.some((u) => u.email == email)) {
    return { error: "An account with this email already exists." };
  }
  const stored: StoredUser = {
    id: randomUUID(),
    name: input.name.trim(),
    email,
    role: input.role,
    createdAt: new Date().toISOString(),
    prefs: DEFAULT_PREFS,
    passwordHash: hashPassword(input.password),
  };
  await writeAll(COLLECTION, [...users, stored]);
  return { user: toUser(stored) };
}

export async function deleteUser(id: string): Promise<void> {
  await writeAll(COLLECTION, (await load()).filter((u) => u.id != id));
}

async function patchUser(id: string, patch: Partial<StoredUser>) {
  const users = await load();
  await writeAll(
    COLLECTION,
    users.map((u) => (u.id == id ? { ...u, ...patch } : u)),
  );
}

export const updateProfile = (id: string, name: string) => patchUser(id, { name: name.trim() });
export const updatePrefs = (id: string, prefs: NotificationPrefs) => patchUser(id, { prefs });

export async function changePassword(
  id: string,
  current: string,
  next: string,
): Promise<{ error: string } | { ok: true }> {
  const user = (await load()).find((u) => u.id == id);
  if (!user || !checkPassword(current, user.passwordHash)) {
    return { error: "Your current password is incorrect." };
  }
  await patchUser(id, { passwordHash: hashPassword(next) });
  return { ok: true };
}
