"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { DeleteButton } from "@/components/crm/delete-button";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { deleteTaskAction, setTaskStatusAction } from "@/lib/actions/crm";
import { TASK_PRIORITY, TASK_STATUS } from "@/lib/constants";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { Task, TaskStatus } from "@/types";

interface Props {
  tasks: Task[];
  /** customerId -> customer name */
  names: Record<string, string>;
  /** userId -> user name (shown to admins) */
  owners?: Record<string, string>;
  editableIds: string[];
}

export function TaskList({ tasks: serverTasks, names, owners, editableIds }: Props) {
  const [changed, setChanged] = useState<Record<string, TaskStatus>>({});
  const [, startTransition] = useTransition();
  const tasks = serverTasks.map((t) => ({ ...t, status: changed[t.id] ?? t.status }));

  const setStatus = (id: string, status: TaskStatus) => {
    setChanged((c) => ({ ...c, [id]: status }));
    startTransition(() => setTaskStatusAction(id, status));
  };

  const open = tasks.filter((t) => t.status != "done").length;

  if (tasks.length == 0) {
    return (
      <Card>
        <EmptyState title="No tasks yet" description="Add a task to start tracking your work." />
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      <p className="text-sm text-fg-muted">
        {open} open, {tasks.length - open} done
      </p>
      <Card>
        <ul className="divide-y divide-line">
          {tasks.map((task) => {
            const done = task.status == "done";
            const editable = editableIds.includes(task.id);
            return (
              <li key={task.id} className="flex flex-wrap items-center gap-3 px-5 py-3">
                <input
                  type="checkbox"
                  checked={done}
                  disabled={!editable}
                  onChange={() => setStatus(task.id, done ? "todo" : "done")}
                  aria-label={`Mark "${task.title}" as ${done ? "not done" : "done"}`}
                  className="size-4 accent-teal-600"
                />
                <div className="min-w-0 flex-1 basis-56">
                  <p className={cn("text-sm text-fg", done && "text-fg-muted line-through")}>{task.title}</p>
                  <p className="text-xs text-fg-muted">
                    {task.customerId && names[task.customerId] && (
                      <>
                        <Link href={`/customers/${task.customerId}`} className="hover:text-accent">
                          {names[task.customerId]}
                        </Link>{" "}
                        ·{" "}
                      </>
                    )}
                    Due {formatDate(task.dueDate)}
                    {owners && ` · ${task.ownerId ? (owners[task.ownerId] ?? "Unknown") : "Team"}`}
                  </p>
                </div>
                <Badge tone={TASK_PRIORITY[task.priority].tone}>{TASK_PRIORITY[task.priority].label}</Badge>
                <Badge tone={TASK_STATUS[task.status].tone}>{TASK_STATUS[task.status].label}</Badge>
                {editable && (
                  <>
                    <select
                      aria-label={`Change status of ${task.title}`}
                      value={task.status}
                      onChange={(e) => setStatus(task.id, e.target.value as TaskStatus)}
                      className="h-8 rounded-md border border-line bg-surface px-2 text-xs text-fg"
                    >
                      {Object.entries(TASK_STATUS).map(([id, s]) => (
                        <option key={id} value={id}>
                          {s.label}
                        </option>
                      ))}
                    </select>
                    <DeleteButton action={deleteTaskAction} id={task.id} confirmText={`Delete the task "${task.title}"?`} />
                  </>
                )}
              </li>
            );
          })}
        </ul>
      </Card>
    </div>
  );
}
