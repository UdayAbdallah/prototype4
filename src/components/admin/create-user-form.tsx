"use client";

import { useActionState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createUserAction } from "@/lib/actions/users";

export function CreateUserForm() {
  const [state, formAction, pending] = useActionState(createUserAction, undefined);
  const errors = state?.fieldErrors;

  return (
    <form action={formAction} noValidate className="space-y-4">
      {state?.error && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300"
        >
          {state.error}
        </div>
      )}
      {state?.success && (
        <div
          role="status"
          className="rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700 dark:border-emerald-900 dark:bg-emerald-950 dark:text-emerald-300"
        >
          {state.success}
        </div>
      )}

      <Input label="Full name" name="name" defaultValue={state?.values?.name} error={errors?.name} />
      <Input
        label="Work email"
        name="email"
        type="email"
        autoComplete="off"
        defaultValue={state?.values?.email}
        error={errors?.email}
      />
      <Input
        label="Temporary password"
        name="password"
        type="text"
        autoComplete="off"
        placeholder="At least 8 characters"
        error={errors?.password}
      />

      <div className="space-y-1.5">
        <label htmlFor="role" className="text-sm font-medium text-fg">
          Role
        </label>
        <select
          id="role"
          name="role"
          defaultValue={state?.values?.role ?? "employee"}
          className="h-10 w-full rounded-lg border border-line bg-surface px-3 text-sm text-fg focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
        >
          <option value="employee">Employee</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      <Button type="submit" className="w-full" loading={pending}>
        {pending ? "Creating..." : "Create account"}
      </Button>
    </form>
  );
}
