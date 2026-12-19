import { Sidebar } from "@/components/layout/sidebar";
import { Topbar, type SearchItem } from "@/components/layout/topbar";
import { getCustomers, getDeals, getTasks } from "@/lib/data";
import { requireUser } from "@/lib/session";

// Every page inside the (dashboard) group requires a signed-in user.
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const user = await requireUser();
  const [customers, deals, tasks] = await Promise.all([getCustomers(), getDeals(), getTasks(user)]);
  const names = Object.fromEntries(customers.map((c) => [c.id, c.name]));

  const items: SearchItem[] = [
    ...customers.map((c) => ({
      id: c.id,
      kind: "Customer" as const,
      title: c.name,
      subtitle: `${c.company.name} · ${c.email}`,
      href: `/customers/${c.id}`,
    })),
    ...deals.map((d) => ({
      id: d.id,
      kind: "Deal" as const,
      title: d.title,
      subtitle: names[d.customerId] ?? "",
      href: "/deals",
    })),
    ...tasks.map((t) => ({
      id: t.id,
      kind: "Task" as const,
      title: t.title,
      subtitle: t.customerId ? names[t.customerId] : "General",
      href: "/tasks",
    })),
  ];

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      <Sidebar isAdmin={user.role == "admin"} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar user={{ name: user.name, role: user.role }} items={items} />
        <main className="mx-auto w-full max-w-6xl flex-1 space-y-6 p-4 sm:p-8">{children}</main>
      </div>
    </div>
  );
}
