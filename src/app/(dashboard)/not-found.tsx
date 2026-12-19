import Link from "next/link";
import { EmptyState } from "@/components/ui/empty-state";

export default function NotFound() {
  return (
    <EmptyState
      title="We couldn't find that"
      description="The customer or page may have been deleted, or the link is wrong."
      action={
        <Link href="/dashboard" className="text-sm font-medium text-accent hover:underline">
          Back to the dashboard
        </Link>
      }
    />
  );
}
