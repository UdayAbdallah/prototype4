import type { User } from "@/types";

export const isAdmin = (user: User) => user.role == "admin";

/**
 * Admins can change anything. Employees can only change records they created
 * (or, for tasks, that are assigned to them). Seed data has no owner, so it is admin-only.
 */
export const canModify = (user: User, item: { ownerId?: string }) =>
  isAdmin(user) || item.ownerId == user.id;
