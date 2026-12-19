"use client";

import { useTheme } from "next-themes";
import { useActionState, useEffect, useState } from "react";
import { FiMonitor, FiMoon, FiSun } from "react-icons/fi";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormAlerts } from "@/components/ui/form-alerts";
import { Input } from "@/components/ui/input";
import { changePasswordAction, updatePrefsAction, updateProfileAction } from "@/lib/actions/settings";
import { cn } from "@/lib/utils";
import type { NotificationPrefs, User } from "@/types";

export function ProfileForm({ user }: { user: User }) {
  const [state, action, pending] = useActionState(updateProfileAction, undefined);
  return (
    <form action={action} noValidate className="space-y-4">
      <FormAlerts state={state} />
      <Input label="Full name" name="name" defaultValue={state?.values?.name ?? user.name} error={state?.fieldErrors?.name} />
      <Input label="Email" value={user.email} readOnly disabled />
      <p className="flex items-center gap-2 text-sm text-fg-muted">
        Role: <Badge tone={user.role == "admin" ? "info" : "neutral"}>{user.role == "admin" ? "Admin" : "Employee"}</Badge>
      </p>
      <Button type="submit" loading={pending}>
        Save profile
      </Button>
    </form>
  );
}

export function PasswordForm() {
  const [state, action, pending] = useActionState(changePasswordAction, undefined);
  const e = state?.fieldErrors;
  return (
    <form action={action} noValidate className="space-y-4">
      <FormAlerts state={state} />
      <Input label="Current password" name="current" type="password" autoComplete="current-password" error={e?.current} />
      <Input label="New password" name="next" type="password" autoComplete="new-password" error={e?.next} />
      <Input label="Confirm new password" name="confirm" type="password" autoComplete="new-password" error={e?.confirm} />
      <Button type="submit" loading={pending}>
        Change password
      </Button>
    </form>
  );
}

const options: { key: keyof NotificationPrefs; label: string; hint: string }[] = [
  { key: "email", label: "Email notifications", hint: "Receive important updates by email." },
  { key: "taskReminders", label: "Task reminders", hint: "Get reminded before a task is due." },
  { key: "dealUpdates", label: "Deal updates", hint: "Know when a deal changes stage." },
  { key: "weeklyDigest", label: "Weekly digest", hint: "A summary of your pipeline every Monday." },
];

export function NotificationsForm({ prefs }: { prefs: NotificationPrefs }) {
  const [state, action, pending] = useActionState(updatePrefsAction, undefined);
  return (
    <form action={action} className="space-y-4">
      <FormAlerts state={state} />
      <ul className="divide-y divide-line">
        {options.map((o) => (
          <li key={o.key}>
            <label className="flex cursor-pointer items-start gap-3 py-3">
              <input type="checkbox" name={o.key} defaultChecked={prefs[o.key]} className="mt-0.5 size-4 accent-teal-600" />
              <span>
                <span className="block text-sm font-medium text-fg">{o.label}</span>
                <span className="block text-xs text-fg-muted">{o.hint}</span>
              </span>
            </label>
          </li>
        ))}
      </ul>
      <Button type="submit" loading={pending}>
        Save notification settings
      </Button>
    </form>
  );
}

const themes = [
  { id: "light", label: "Light", icon: FiSun },
  { id: "dark", label: "Dark", icon: FiMoon },
  { id: "system", label: "System", icon: FiMonitor },
] as const;

export function ThemeSettings() {
  const { theme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  return (
    <div role="group" aria-label="Theme" className="grid gap-3 sm:grid-cols-3">
      {themes.map(({ id, label, icon: Icon }) => {
        const active = mounted && theme == id;
        return (
          <button
            key={id}
            type="button"
            aria-pressed={active}
            onClick={() => setTheme(id)}
            className={cn(
              "flex items-center justify-center gap-2 rounded-lg border px-4 py-3 text-sm font-medium transition-colors",
              active ? "border-accent bg-accent/10 text-fg" : "border-line text-fg-muted hover:bg-surface-muted",
            )}
          >
            <Icon aria-hidden className="size-4" /> {label}
          </button>
        );
      })}
    </div>
  );
}
