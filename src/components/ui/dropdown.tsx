"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { FiChevronDown } from "react-icons/fi";

/** Button that opens a small menu. Closes on outside click, Escape, or choosing an item. */
export function Dropdown({ label, children }: { label: ReactNode; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (!ref.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key == "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className="flex h-10 items-center gap-2 rounded-lg px-2 text-sm text-fg hover:bg-surface-muted"
      >
        {label}
        <FiChevronDown aria-hidden className="size-4 text-fg-muted" />
      </button>
      {/* Keep the menu mounted and only hide it: removing it on click would cancel the
          Sign out form's submit before it is sent. */}
      <div
        role="menu"
        hidden={!open}
        onClick={() => setOpen(false)}
        className="absolute right-0 z-30 mt-1 w-48 overflow-hidden rounded-xl border border-line bg-surface py-1 shadow-lg"
      >
        {children}
      </div>
    </div>
  );
}

export const menuItemClass =
  "flex w-full items-center gap-2 px-4 py-2 text-left text-sm text-fg hover:bg-surface-muted";
