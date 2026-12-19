import type { Metadata } from "next";
import {
  NotificationsForm,
  PasswordForm,
  ProfileForm,
  ThemeSettings,
} from "@/components/settings/settings-forms";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Settings" };

export default async function SettingsPage() {
  const user = await requireUser();

  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-fg">Settings</h1>
        <p className="mt-1 text-sm text-fg-muted">Manage your profile, notifications and appearance.</p>
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>User information</CardTitle>
          </CardHeader>
          <CardContent>
            <ProfileForm user={user} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Change password</CardTitle>
          </CardHeader>
          <CardContent>
            <PasswordForm />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notification settings</CardTitle>
          </CardHeader>
          <CardContent>
            <NotificationsForm prefs={user.prefs} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Theme settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <ThemeSettings />
            <p className="text-xs text-fg-muted">System follows your device. The choice is saved in this browser.</p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
