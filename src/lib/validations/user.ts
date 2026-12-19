import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().trim().min(2, "Enter the employee's full name"),
  email: z
    .string()
    .trim()
    .min(1, "Enter an email address")
    .email("Enter a valid email address, like name@company.com"),
  password: z.string().min(8, "The password must be at least 8 characters"),
  role: z.enum(["admin", "employee"]),
});
