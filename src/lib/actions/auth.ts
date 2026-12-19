"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/lib/auth";
import { SESSION_MAX_AGE, createSessionToken } from "@/lib/session";
import { verifyUser } from "@/lib/users";
import { loginSchema, type LoginValues } from "@/lib/validations/auth";

export type LoginResult = { error: string } | undefined;

export async function loginAction(values: LoginValues): Promise<LoginResult> {
  // Validate again on the server: never trust the client alone.
  const parsed = loginSchema.safeParse(values);
  if (!parsed.success) {
    return { error: "Check your email and password, then try again." };
  }

  const user = await verifyUser(parsed.data.email, parsed.data.password);
  if (!user) {
    return { error: "Email or password is incorrect." };
  }

  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, createSessionToken(user.id), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV == "production",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });

  redirect("/dashboard");
}

export async function logoutAction(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(SESSION_COOKIE);
  redirect("/login");
}
