import { randomUUID } from "crypto";
import { activities } from "@/data/activities";
import { customers } from "@/data/customers";
import { deals } from "@/data/deals";
import { tasks } from "@/data/tasks";
import { readAll, writeAll } from "@/lib/store";
import { isAdmin } from "@/lib/permissions";
import type { Activity, Customer, Deal, DealStage, Note, Task, TaskStatus, User } from "@/types";

/*
 * Data-access layer. Pages and actions only call these async functions.
 * Backed by src/lib/store.ts today; point them at a database later.
 */

const loadCustomers = () => readAll<Customer>("customers", () => structuredClone(customers));
const loadDeals = () => readAll<Deal>("deals", () => structuredClone(deals));
const loadTasks = () => readAll<Task>("tasks", () => structuredClone(tasks));
const loadActivities = () => readAll<Activity>("activities", () => structuredClone(activities));

// ---- Customers
export async function getCustomers(): Promise<Customer[]> {
  return loadCustomers();
}

export async function getCustomerById(id: string): Promise<Customer | undefined> {
  return (await loadCustomers()).find((c) => c.id == id);
}

export async function createCustomer(input: Omit<Customer, "id" | "notes" | "createdAt">) {
  const customer: Customer = {
    ...input,
    id: randomUUID(),
    notes: [],
    createdAt: new Date().toISOString().slice(0, 10),
  };
  await writeAll("customers", [customer, ...(await loadCustomers())]);
  return customer;
}

/** Deletes a customer together with its deals, tasks and activity. */
export async function deleteCustomer(id: string): Promise<void> {
  await writeAll("customers", (await loadCustomers()).filter((c) => c.id != id));
  await writeAll("deals", (await loadDeals()).filter((d) => d.customerId != id));
  await writeAll("tasks", (await loadTasks()).filter((t) => t.customerId != id));
  await writeAll("activities", (await loadActivities()).filter((a) => a.customerId != id));
}

export async function addNote(customerId: string, body: string, author: string): Promise<void> {
  const note: Note = {
    id: randomUUID(),
    body,
    author,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  await writeAll(
    "customers",
    (await loadCustomers()).map((c) => (c.id == customerId ? { ...c, notes: [note, ...c.notes] } : c)),
  );
  await addActivity({ type: "note", summary: `${author} added a note`, customerId });
}

// ---- Deals
export async function getDeals(): Promise<Deal[]> {
  return loadDeals();
}

export async function getDealById(id: string): Promise<Deal | undefined> {
  return (await loadDeals()).find((d) => d.id == id);
}

export async function getDealsByCustomerId(customerId: string): Promise<Deal[]> {
  return (await loadDeals()).filter((d) => d.customerId == customerId);
}

export async function createDeal(input: Omit<Deal, "id">) {
  await writeAll("deals", [{ ...input, id: randomUUID() }, ...(await loadDeals())]);
  await addActivity({
    type: "deal",
    summary: `New deal created: ${input.title}`,
    customerId: input.customerId,
  });
}

export async function setDealStage(id: string, stage: DealStage): Promise<void> {
  await writeAll("deals", (await loadDeals()).map((d) => (d.id == id ? { ...d, stage } : d)));
}

export async function deleteDeal(id: string): Promise<void> {
  await writeAll("deals", (await loadDeals()).filter((d) => d.id != id));
}

// ---- Tasks (employees only see tasks assigned to them)
export async function getTasks(user: User): Promise<Task[]> {
  const all = await loadTasks();
  const visible = isAdmin(user) ? all : all.filter((t) => t.ownerId == user.id);
  return [...visible].sort((a, b) => a.dueDate.localeCompare(b.dueDate));
}

export async function getTaskById(id: string): Promise<Task | undefined> {
  return (await loadTasks()).find((t) => t.id == id);
}

export async function createTask(input: Omit<Task, "id">) {
  await writeAll("tasks", [{ ...input, id: randomUUID() }, ...(await loadTasks())]);
}

export async function setTaskStatus(id: string, status: TaskStatus): Promise<void> {
  await writeAll("tasks", (await loadTasks()).map((t) => (t.id == id ? { ...t, status } : t)));
}

export async function deleteTask(id: string): Promise<void> {
  await writeAll("tasks", (await loadTasks()).filter((t) => t.id != id));
}

// ---- Activity
export async function addActivity(input: Omit<Activity, "id" | "createdAt">): Promise<void> {
  const activity: Activity = { ...input, id: randomUUID(), createdAt: new Date().toISOString() };
  await writeAll("activities", [activity, ...(await loadActivities())]);
}

export async function getActivities(limit?: number): Promise<Activity[]> {
  const sorted = [...(await loadActivities())].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  return limit ? sorted.slice(0, limit) : sorted;
}

export async function getActivitiesByCustomerId(customerId: string): Promise<Activity[]> {
  return (await getActivities()).filter((a) => a.customerId == customerId);
}

// ---- Dashboard
export async function getDashboardStats(user: User) {
  const [allCustomers, allDeals, myTasks] = await Promise.all([
    loadCustomers(),
    loadDeals(),
    getTasks(user),
  ]);
  return {
    totalCustomers: allCustomers.length,
    activeDeals: allDeals.filter((d) => d.stage != "won" && d.stage != "lost").length,
    revenue: allDeals.filter((d) => d.stage == "won").reduce((sum, d) => sum + d.value, 0),
    openTasks: myTasks.filter((t) => t.status != "done").length,
  };
}

/** Won-deal revenue for each of the last six months, oldest first. */
export async function getRevenueByMonth(): Promise<{ label: string; total: number }[]> {
  const won = (await loadDeals()).filter((d) => d.stage == "won");
  const now = new Date();
  return Array.from({ length: 6 }, (_, i) => {
    const date = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - (5 - i), 1));
    const key = date.toISOString().slice(0, 7);
    return {
      label: date.toLocaleString("en-US", { month: "short", timeZone: "UTC" }),
      total: won.filter((d) => d.closingDate.startsWith(key)).reduce((sum, d) => sum + d.value, 0),
    };
  });
}
