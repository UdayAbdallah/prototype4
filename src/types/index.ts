export type CustomerStatus = "active" | "lead" | "inactive";

export interface Company {
  name: string;
  industry: string;
  size: string;
  website: string;
  location: string;
}

export interface Note {
  id: string;
  body: string;
  author: string;
  createdAt: string; // ISO date
}

export interface Customer {
  id: string;
  name: string;
  email: string;
  phone: string;
  status: CustomerStatus;
  company: Company;
  notes: Note[];
  createdAt: string; // ISO date
  ownerId?: string; // user who created it; undefined = seed data (admin only)
}

export type DealStage =
  | "lead"
  | "contacted"
  | "proposal"
  | "negotiation"
  | "won"
  | "lost";

export interface Deal {
  id: string;
  title: string;
  customerId: string;
  value: number; // USD
  stage: DealStage;
  closingDate: string; // ISO date
  ownerId?: string;
}

export type TaskPriority = "low" | "medium" | "high";
export type TaskStatus = "todo" | "in-progress" | "done";

export interface Task {
  id: string;
  title: string;
  customerId?: string;
  priority: TaskPriority;
  status: TaskStatus;
  dueDate: string; // ISO date
  ownerId?: string; // the user the task is assigned to
}

export type ActivityType = "call" | "email" | "meeting" | "note" | "deal";

export interface Activity {
  id: string;
  type: ActivityType;
  summary: string;
  customerId: string;
  createdAt: string; // ISO date-time
}

export type UserRole = "admin" | "employee";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  createdAt: string; // ISO date-time
  prefs: NotificationPrefs;
}

export interface StoredUser extends User {
  passwordHash: string;
}

export interface NotificationPrefs {
  email: boolean;
  taskReminders: boolean;
  dealUpdates: boolean;
  weeklyDigest: boolean;
}

/** Shared result shape for form server actions. */
export type FormState =
  | {
      error?: string;
      success?: string;
      fieldErrors?: Record<string, string | undefined>;
      values?: Record<string, string>;
    }
  | undefined;
