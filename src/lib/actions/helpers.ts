import type { ZodError } from "zod";
import type { FormState } from "@/types";

/** Text fields from a form, minus anything that looks like a password. */
export function textValues(formData: FormData): Record<string, string> {
  const values: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value == "string" && !key.toLowerCase().includes("password")) values[key] = value;
  }
  return values;
}

export function failure(error: ZodError, values: Record<string, string>): FormState {
  const fields = error.flatten().fieldErrors as Record<string, string[] | undefined>;
  return {
    values,
    fieldErrors: Object.fromEntries(Object.entries(fields).map(([k, v]) => [k, v?.[0]])),
  };
}
