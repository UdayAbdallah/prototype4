"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { failure, textValues } from "@/lib/actions/helpers";
import {
  addNote,
  createCustomer,
  createDeal,
  createTask,
  deleteCustomer,
  deleteDeal,
  deleteTask,
  getCustomerById,
  getDealById,
  getTaskById,
  setDealStage,
  setTaskStatus,
} from "@/lib/data";
import { canModify, isAdmin } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import { customerSchema, dealSchema, noteSchema, taskSchema } from "@/lib/validations/crm";
import type { DealStage, FormState, TaskStatus } from "@/types";

// ---- Customers
export async function createCustomerAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const values = textValues(formData);
  const parsed = customerSchema.safeParse(values);
  if (!parsed.success) return failure(parsed.error, values);

  const { company, industry, location, ...rest } = parsed.data;
  await createCustomer({
    ...rest,
    company: {
      name: company,
      industry: industry || "General",
      size: "Not set",
      website: "Not set",
      location: location || "Not set",
    },
    ownerId: user.id,
  });
  revalidatePath("/customers");
  return { success: `${parsed.data.name} was added.` };
}

export async function deleteCustomerAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const customer = await getCustomerById(String(formData.get("id") ?? ""));
  if (!customer || !canModify(user, customer)) return;
  await deleteCustomer(customer.id);
  revalidatePath("/", "layout");
  redirect("/customers");
}

export async function addNoteAction(
  customerId: string,
  _prev: FormState,
  formData: FormData,
): Promise<FormState> {
  const user = await requireUser();
  const parsed = noteSchema.safeParse(textValues(formData));
  if (!parsed.success) return failure(parsed.error, {});
  await addNote(customerId, parsed.data.body, user.name);
  revalidatePath(`/customers/${customerId}`);
  return { success: "Note added." };
}

// ---- Deals
export async function createDealAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const values = textValues(formData);
  const parsed = dealSchema.safeParse(values);
  if (!parsed.success) return failure(parsed.error, values);
  await createDeal({ ...parsed.data, ownerId: user.id });
  revalidatePath("/", "layout");
  return { success: "Deal added." };
}

export async function moveDealAction(id: string, stage: DealStage): Promise<void> {
  const user = await requireUser();
  const deal = await getDealById(id);
  if (!deal || !canModify(user, deal)) return;
  await setDealStage(id, stage);
  revalidatePath("/", "layout");
}

export async function deleteDealAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const deal = await getDealById(String(formData.get("id") ?? ""));
  if (!deal || !canModify(user, deal)) return;
  await deleteDeal(deal.id);
  revalidatePath("/", "layout");
}

// ---- Tasks
export async function createTaskAction(_prev: FormState, formData: FormData): Promise<FormState> {
  const user = await requireUser();
  const values = textValues(formData);
  const parsed = taskSchema.safeParse(values);
  if (!parsed.success) return failure(parsed.error, values);

  const { customerId, ownerId, ...rest } = parsed.data;
  await createTask({
    ...rest,
    customerId: customerId || undefined,
    status: "todo",
    // Employees can only create tasks for themselves; admins can assign anyone.
    ownerId: isAdmin(user) && ownerId ? ownerId : user.id,
  });
  revalidatePath("/", "layout");
  return { success: "Task added." };
}

export async function setTaskStatusAction(id: string, status: TaskStatus): Promise<void> {
  const user = await requireUser();
  const task = await getTaskById(id);
  if (!task || !canModify(user, task)) return;
  await setTaskStatus(id, status);
  revalidatePath("/", "layout");
}

export async function deleteTaskAction(formData: FormData): Promise<void> {
  const user = await requireUser();
  const task = await getTaskById(String(formData.get("id") ?? ""));
  if (!task || !canModify(user, task)) return;
  await deleteTask(task.id);
  revalidatePath("/", "layout");
}
