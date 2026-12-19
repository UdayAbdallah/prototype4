import type { Metadata } from "next";
import { CreateUserForm } from "@/components/admin/create-user-form";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { deleteUserAction } from "@/lib/actions/users";
import { formatDate } from "@/lib/format";
import { requireAdmin } from "@/lib/session";
import { getUsers } from "@/lib/users";

export const metadata: Metadata = { title: "Admin" };

export default async function AdminPage() {
  const admin = await requireAdmin();
  const users = await getUsers();

  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-fg">Admin</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Create accounts for your team. They sign in on the same login page.
        </p>
      </header>

      <div className="grid gap-4 lg:grid-cols-[360px_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Add an account</CardTitle>
          </CardHeader>
          <CardContent>
            <CreateUserForm />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Accounts ({users.length})</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="divide-y divide-line">
              {users.map((user) => (
                <li key={user.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-fg">
                      {user.name}
                      {user.id == admin.id && <span className="ml-2 text-xs text-fg-muted">(you)</span>}
                    </p>
                    <p className="truncate text-xs text-fg-muted">
                      {user.email} · added {formatDate(user.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-2">
                    <Badge tone={user.role == "admin" ? "info" : "neutral"}>
                      {user.role == "admin" ? "Admin" : "Employee"}
                    </Badge>
                    {user.id != admin.id && (
                      <form action={deleteUserAction}>
                        <input type="hidden" name="id" value={user.id} />
                        <Button type="submit" variant="ghost" size="sm" aria-label={`Delete ${user.name}`}>
                          Delete
                        </Button>
                      </form>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
