"use server";

import { revalidatePath } from "next/cache";
import { failure, textValues } from "@/lib/actions/helpers";
import { requireUser } from "@/lib/session";
import { changePassword, updatePrefs, updateProfile } from "@/lib/users";
import { passwordSchema, profileSchema } from "@/lib/validations/crm";
import type { FormState } from "@/types";

export async function updateProfileAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const values = textValues(formData);
  const parsed = profileSchema.safeParse(values);
  if (!parsed.success) return failure(parsed.error, values);
  await updateProfile(user.id, parsed.data.name);
  revalidatePath("/", "layout");
  return { success: "Profile saved." };
}

export async function changePasswordAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const parsed = passwordSchema.safeParse({
    current: formData.get("current"),
    next: formData.get("next"),
    confirm: formData.get("confirm"),
  });
  if (!parsed.success) return failure(parsed.error, {});
  const result = await changePassword(user.id, parsed.data.current, parsed.data.next);
  if ("error" in result) return { error: result.error };
  return { success: "Password changed." };
}

export async function updatePrefsAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const on = (key: string) => formData.get(key) == "on";
  await updatePrefs(user.id, {
    email: on("email"),
    taskReminders: on("taskReminders"),
    dealUpdates: on("dealUpdates"),
    weeklyDigest: on("weeklyDigest"),
  });
  revalidatePath("/settings");
  return { success: "Notification settings saved." };
}
