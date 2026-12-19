import type { Metadata } from "next";
import { ActivityList } from "@/components/crm/activity-list";
import { RevenueChart } from "@/components/crm/revenue-chart";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { DEAL_STAGES, TASK_PRIORITY } from "@/lib/constants";
import {
  getActivities,
  getCustomers,
  getDashboardStats,
  getDeals,
  getRevenueByMonth,
  getTasks,
} from "@/lib/data";
import { formatCurrency, formatDate } from "@/lib/format";
import { isAdmin } from "@/lib/permissions";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const user = await requireUser();
  const admin = isAdmin(user);
  const [customers, deals, tasks, activities, stats, revenue] = await Promise.all([
    getCustomers(),
    getDeals(),
    getTasks(user),
    getActivities(6),
    getDashboardStats(user),
    getRevenueByMonth(),
  ]);

  const names = Object.fromEntries(customers.map((c) => [c.id, c.name]));
  const stageTotals = DEAL_STAGES.map((stage) => ({
    ...stage,
    total: deals.filter((d) => d.stage == stage.id).reduce((sum, d) => sum + d.value, 0),
  }));
  const maxTotal = Math.max(...stageTotals.map((s) => s.total), 1);
  const upcoming = tasks.filter((t) => t.status != "done").slice(0, 5);

  const cards = [
    { label: "Total customers", value: String(stats.totalCustomers) },
    { label: "Active deals", value: String(stats.activeDeals) },
    { label: "Revenue (won deals)", value: formatCurrency(stats.revenue) },
    { label: admin ? "Open tasks (everyone)" : "My open tasks", value: String(stats.openTasks) },
  ];

  return (
    <>
      <header>
        <h1 className="text-2xl font-semibold tracking-tight text-fg">Welcome back, {user.name}</h1>
        <p className="mt-1 text-sm text-fg-muted">
          {admin
            ? "Admin view: you can manage every record and every account."
            : "Employee view: shared customers and deals, plus the tasks assigned to you."}
        </p>
      </header>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <Card key={card.label}>
            <CardHeader>
              <CardTitle>{card.label}</CardTitle>
            </CardHeader>
            <CardContent className="pt-2">
              <p className="text-3xl font-semibold tracking-tight text-fg">{card.value}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Revenue over the last 6 months</CardTitle>
          </CardHeader>
          <CardContent>
            <RevenueChart data={revenue} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Pipeline value by stage</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {stageTotals.map((stage) => (
              <div key={stage.id} className="flex items-center gap-3 text-sm">
                <span className="w-24 text-fg">{stage.label}</span>
                <div className="h-2.5 flex-1 rounded-full bg-surface-muted">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${(stage.total / maxTotal) * 100}%` }} />
                </div>
                <span className="w-20 text-right text-fg-muted">{formatCurrency(stage.total)}</span>
              </div>
            ))}
          </CardContent>
        </Card>
      </section>

      <section className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Upcoming tasks</CardTitle>
          </CardHeader>
          <CardContent>
            {upcoming.length == 0 ? (
              <EmptyState title="Nothing due" description="You have no open tasks." />
            ) : (
              <ul className="divide-y divide-line">
                {upcoming.map((task) => (
                  <li key={task.id} className="flex items-center justify-between gap-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-fg">{task.title}</p>
                      <p className="text-xs text-fg-muted">Due {formatDate(task.dueDate)}</p>
                    </div>
                    <Badge tone={TASK_PRIORITY[task.priority].tone}>{TASK_PRIORITY[task.priority].label}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Recent activity</CardTitle>
          </CardHeader>
          <CardContent>
            <ActivityList activities={activities} names={names} />
          </CardContent>
        </Card>
      </section>
    </>
  );
}
