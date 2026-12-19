"use client";

import { useTheme } from "next-themes";
import { FiMoon, FiSun } from "react-icons/fi";
import { Button } from "@/components/ui/button";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();

  return (
    <Button
      type="button"
      variant="ghost"
      size="icon"
      aria-label="Toggle dark mode"
      onClick={() => setTheme(resolvedTheme === "dark" ? "light" : "dark")}
    >
      {/* CSS shows the right icon, so there is no server/client mismatch. */}
      <FiSun aria-hidden className="hidden size-5 dark:block" />
      <FiMoon aria-hidden className="size-5 dark:hidden" />
    </Button>
  );
}
