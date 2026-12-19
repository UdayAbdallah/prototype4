import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FiArrowLeft } from "react-icons/fi";
import { ActivityList } from "@/components/crm/activity-list";
import { DeleteButton } from "@/components/crm/delete-button";
import { NoteForm } from "@/components/crm/forms";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CUSTOMER_STATUS, DEAL_STAGES, TASK_STATUS } from "@/lib/constants";
import {
  getActivitiesByCustomerId,
  getCustomerById,
  getDealsByCustomerId,
  getTasks,
} from "@/lib/data";
import { deleteCustomerAction } from "@/lib/actions/crm";
import { formatCurrency, formatDate } from "@/lib/format";
import { canModify } from "@/lib/permissions";
import { requireUser } from "@/lib/session";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const customer = await getCustomerById((await params).id);
  return { title: customer?.name ?? "Customer" };
}

export default async function CustomerDetailPage({ params }: Props) {
  const { id } = await params;
  const customer = await getCustomerById(id);
  if (!customer) notFound();
  const user = await requireUser();

  const [deals, activities, allTasks] = await Promise.all([
    getDealsByCustomerId(id),
    getActivitiesByCustomerId(id),
    getTasks(user),
  ]);
  const tasks = allTasks.filter((t) => t.customerId == id);
  const status = CUSTOMER_STATUS[customer.status];
  const { company } = customer;

  const details = [
    ["Email", customer.email],
    ["Phone", customer.phone],
    ["Company", company.name],
    ["Industry", company.industry],
    ["Size", company.size],
    ["Website", company.website],
    ["Location", company.location],
    ["Customer since", formatDate(customer.createdAt)],
  ];

  return (
    <>
      <Link
        href="/customers"
        className="inline-flex items-center gap-1 text-sm text-fg-muted hover:text-fg"
      >
        <FiArrowLeft aria-hidden /> All customers
      </Link>

      <header className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-semibold tracking-tight text-fg">{customer.name}</h1>
        <Badge tone={status.tone}>{status.label}</Badge>
        {canModify(user, customer) && (
          <div className="ml-auto">
            <DeleteButton
              action={deleteCustomerAction}
              id={customer.id}
              confirmText={`Delete ${customer.name} and all of their deals, tasks and activity?`}
              label="Delete customer"
            />
          </div>
        )}
      </header>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Details</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
              {details.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-fg-muted">{label}</dt>
                  <dd className="break-words text-fg">{value}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Deals</CardTitle>
          </CardHeader>
          <CardContent>
            {deals.length == 0 ? (
              <p className="text-sm text-fg-muted">No deals yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {deals.map((deal) => (
                  <li key={deal.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-fg">{deal.title}</p>
                      <p className="text-xs text-fg-muted">
                        {DEAL_STAGES.find((s) => s.id == deal.stage)?.label} · closes{" "}
                        {formatDate(deal.closingDate)}
                      </p>
                    </div>
                    <span className="text-sm font-medium text-fg">{formatCurrency(deal.value)}</span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Tasks</CardTitle>
          </CardHeader>
          <CardContent>
            {tasks.length == 0 ? (
              <p className="text-sm text-fg-muted">No tasks for this customer.</p>
            ) : (
              <ul className="divide-y divide-line">
                {tasks.map((task) => (
                  <li key={task.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm text-fg">{task.title}</p>
                      <p className="text-xs text-fg-muted">Due {formatDate(task.dueDate)}</p>
                    </div>
                    <Badge tone={TASK_STATUS[task.status].tone}>{TASK_STATUS[task.status].label}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Notes</CardTitle>
          </CardHeader>
          <CardContent>
            <NoteForm customerId={customer.id} />
            {customer.notes.length == 0 ? (
              <p className="text-sm text-fg-muted">No notes yet.</p>
            ) : (
              <ul className="space-y-3">
                {customer.notes.map((note) => (
                  <li key={note.id} className="rounded-lg bg-surface-muted p-3 text-sm text-fg">
                    {note.body}
                    <span className="mt-1 block text-xs text-fg-muted">
                      {note.author} · {formatDate(note.createdAt)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <ActivityList activities={activities} />
        </CardContent>
      </Card>
    </>
  );
}
