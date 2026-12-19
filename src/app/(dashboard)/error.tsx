"use client";

import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";

export default function ErrorPage({ reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState
      title="Something went wrong"
      description="The page could not be loaded. Try again, and if it keeps happening, reload the app."
      action={<Button onClick={reset}>Try again</Button>}
    />
  );
}
