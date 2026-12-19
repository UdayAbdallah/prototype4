import { z } from "zod";

export const loginSchema = z.object({
  email: z
    .string()
    .trim()
    .min(1, "Enter your email address")
    .email("Enter a valid email address, like name@company.com"),
  password: z
    .string()
    .min(1, "Enter your password")
    .min(8, "Your password must be at least 8 characters"),
});

export type LoginValues = z.infer<typeof loginSchema>;
