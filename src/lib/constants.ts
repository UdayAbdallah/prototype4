import type { BadgeTone } from "@/components/ui/badge";
import type {
  CustomerStatus,
  DealStage,
  TaskPriority,
  TaskStatus,
} from "@/types";

type Meta = { label: string; tone: BadgeTone };

export const DEAL_STAGES: { id: DealStage; label: string }[] = [
  { id: "lead", label: "Lead" },
  { id: "contacted", label: "Contacted" },
  { id: "proposal", label: "Proposal" },
  { id: "negotiation", label: "Negotiation" },
  { id: "won", label: "Won" },
  { id: "lost", label: "Lost" },
];

export const CUSTOMER_STATUS: Record<CustomerStatus, Meta> = {
  active: { label: "Active", tone: "success" },
  lead: { label: "Lead", tone: "info" },
  inactive: { label: "Inactive", tone: "neutral" },
};

export const TASK_PRIORITY: Record<TaskPriority, Meta> = {
  low: { label: "Low", tone: "neutral" },
  medium: { label: "Medium", tone: "warning" },
  high: { label: "High", tone: "danger" },
};

export const TASK_STATUS: Record<TaskStatus, Meta> = {
  todo: { label: "To do", tone: "neutral" },
  "in-progress": { label: "In progress", tone: "info" },
  done: { label: "Done", tone: "success" },
};
