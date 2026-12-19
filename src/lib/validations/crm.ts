import { z } from "zod";

const date = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Pick a date");

export const customerSchema = z.object({
  name: z.string().trim().min(2, "Enter the customer's name"),
  email: z.string().trim().email("Enter a valid email address"),
  phone: z.string().trim().min(5, "Enter a phone number"),
  company: z.string().trim().min(2, "Enter the company name"),
  industry: z.string().trim().optional(),
  location: z.string().trim().optional(),
  status: z.enum(["active", "lead", "inactive"]),
});

export const dealSchema = z.object({
  title: z.string().trim().min(2, "Enter a deal title"),
  customerId: z.string().min(1, "Choose a customer"),
  value: z.coerce.number({ invalid_type_error: "Enter an amount" }).positive("Enter an amount above 0"),
  stage: z.enum(["lead", "contacted", "proposal", "negotiation", "won", "lost"]),
  closingDate: date,
});

export const taskSchema = z.object({
  title: z.string().trim().min(2, "Enter a task title"),
  customerId: z.string().optional(),
  priority: z.enum(["low", "medium", "high"]),
  dueDate: date,
  ownerId: z.string().optional(),
});

export const noteSchema = z.object({ body: z.string().trim().min(2, "Write a note first") });

export const profileSchema = z.object({ name: z.string().trim().min(2, "Enter your name") });

export const passwordSchema = z
  .object({
    current: z.string().min(1, "Enter your current password"),
    next: z.string().min(8, "The new password must be at least 8 characters"),
    confirm: z.string(),
  })
  .refine((v) => v.next == v.confirm, { path: ["confirm"], message: "The passwords do not match" });
