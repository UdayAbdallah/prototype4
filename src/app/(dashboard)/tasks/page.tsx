import type { Metadata } from "next";
import { AddTaskButton } from "@/components/crm/forms";
import { TaskList } from "@/components/crm/task-list";
import { getCustomers, getTasks } from "@/lib/data";
import { canModify, isAdmin } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import { getUsers } from "@/lib/users";

export const metadata: Metadata = { title: "Tasks" };

export default async function TasksPage() {
  const user = await requireUser();
  const admin = isAdmin(user);
  const [tasks, customers, users] = await Promise.all([getTasks(user), getCustomers(), getUsers()]);
  const names = Object.fromEntries(customers.map((c) => [c.id, c.name]));
  const owners = Object.fromEntries(users.map((u) => [u.id, u.name]));
  const editableIds = tasks.filter((t) => canModify(user, t)).map((t) => t.id);

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-fg">{admin ? "All tasks" : "My tasks"}</h1>
          <p className="mt-1 text-sm text-fg-muted">
            {admin ? "You can see, assign and delete every task." : "Only tasks assigned to you are shown here."}
          </p>
        </div>
        <AddTaskButton
          customers={customers.map((c) => ({ id: c.id, name: c.name }))}
          assignees={admin ? users.map((u) => ({ id: u.id, name: u.name })) : undefined}
        />
      </header>
      <TaskList tasks={tasks} names={names} owners={admin ? owners : undefined} editableIds={editableIds} />
    </>
  );
}
