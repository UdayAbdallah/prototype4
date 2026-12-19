"use client";

import { Button } from "@/components/ui/button";

/** Small "Delete" button that asks for confirmation, then runs a server action. */
export function DeleteButton({
  action,
  id,
  confirmText,
  label = "Delete",
}: {
  action: (formData: FormData) => void | Promise<void>;
  id: string;
  confirmText: string;
  label?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(e) => {
        if (!window.confirm(confirmText)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <Button type="submit" variant="ghost" size="sm" className="text-red-600 dark:text-red-400">
        {label}
      </Button>
    </form>
  );
}
