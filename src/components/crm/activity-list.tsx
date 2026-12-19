import { FiDollarSign, FiFileText, FiMail, FiPhone, FiUsers } from "react-icons/fi";
import type { IconType } from "react-icons";
import { formatDate } from "@/lib/format";
import type { Activity, ActivityType } from "@/types";

const icons: Record<ActivityType, IconType> = {
  call: FiPhone,
  email: FiMail,
  meeting: FiUsers,
  note: FiFileText,
  deal: FiDollarSign,
};

export function ActivityList({
  activities,
  names,
}: {
  activities: Activity[];
  /** customerId -> customer name. Omit to hide the name (e.g. on a customer page). */
  names?: Record<string, string>;
}) {
  if (activities.length == 0) {
    return <p className="text-sm text-fg-muted">No activity yet.</p>;
  }

  return (
    <ul className="divide-y divide-line">
      {activities.map((activity) => {
        const Icon = icons[activity.type];
        return (
          <li key={activity.id} className="flex items-start gap-3 py-3">
            <span className="mt-0.5 rounded-full bg-surface-muted p-2 text-fg-muted">
              <Icon aria-hidden className="size-4" />
            </span>
            <div className="min-w-0">
              <p className="text-sm text-fg">{activity.summary}</p>
              <p className="text-xs text-fg-muted">
                {names ? `${names[activity.customerId]} · ` : ""}
                {formatDate(activity.createdAt)}
              </p>
            </div>
          </li>
        );
      })}
    </ul>
  );
}
