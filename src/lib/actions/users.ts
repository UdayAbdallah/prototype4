"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/session";
import { createUser, deleteUser } from "@/lib/users";
import { createUserSchema } from "@/lib/validations/user";
import type { UserRole } from "@/types";

export type CreateUserState =
  | {
      error?: string;
      success?: string;
      fieldErrors?: Partial<Record<"name" | "email" | "password" | "role", string>>;
      /** Echoed back so the form keeps what was typed after an error. */
      values?: { name: string; email: string; role: UserRole };
    }
  | undefined;

export async function createUserAction(
  _previous: CreateUserState,
  formData: FormData,
): Promise<CreateUserState> {
  await requireAdmin(); // only admins may create accounts

  const raw = Object.fromEntries(formData);
  const values = {
    name: String(raw.name ?? ""),
    email: String(raw.email ?? ""),
    role: (raw.role == "admin" ? "admin" : "employee") as UserRole,
  };

  const parsed = createUserSchema.safeParse(raw);
  if (!parsed.success) {
    const errors = parsed.error.flatten().fieldErrors;
    return {
      values,
      fieldErrors: {
        name: errors.name?.[0],
        email: errors.email?.[0],
        password: errors.password?.[0],
        role: errors.role?.[0],
      },
    };
  }

  const result = await createUser(parsed.data);
  if ("error" in result) return { values, error: result.error };

  revalidatePath("/admin");
  return { success: `Account created for ${result.user.name}.` };
}

export async function deleteUserAction(formData: FormData): Promise<void> {
  const admin = await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id || id == admin.id) return; // admins can't delete themselves
  await deleteUser(id);
  revalidatePath("/admin");
}
