"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FiLogOut, FiSearch, FiSettings } from "react-icons/fi";
import { Badge } from "@/components/ui/badge";
import { Dropdown, menuItemClass } from "@/components/ui/dropdown";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { logoutAction } from "@/lib/actions/auth";
import type { UserRole } from "@/types";

export interface SearchItem {
  id: string;
  kind: "Customer" | "Deal" | "Task";
  title: string;
  subtitle: string;
  href: string;
}

interface Props {
  user: { name: string; role: UserRole };
  items: SearchItem[];
}

export function Topbar({ user, items }: Props) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState(false);

  const needle = query.trim().toLowerCase();
  const results = needle
    ? items.filter((i) => `${i.title} ${i.subtitle}`.toLowerCase().includes(needle)).slice(0, 8)
    : [];

  // Press "/" anywhere to jump to the search box.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement;
      const typing = ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName);
      if (e.key == "/" && !typing) {
        e.preventDefault();
        inputRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const close = () => {
    setOpen(false);
    setQuery("");
  };

  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-line bg-surface/90 px-4 py-3 backdrop-blur sm:px-8">
      <div
        className="relative max-w-md flex-1"
        onBlur={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false);
        }}
      >
        <FiSearch
          aria-hidden
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-fg-muted"
        />
        <input
          ref={inputRef}
          type="search"
          value={query}
          placeholder="Search customers, deals, tasks (press /)"
          aria-label="Search customers, deals and tasks"
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
          }}
          onFocus={() => setOpen(true)}
          onKeyDown={(e) => {
            if (e.key == "Escape") close();
            if (e.key == "Enter" && results[0]) {
              router.push(results[0].href);
              close();
            }
          }}
          className="h-10 w-full rounded-lg border border-line bg-surface-muted pr-3 pl-9 text-sm text-fg placeholder:text-fg-muted/70 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
        />

        {open && needle && (
          <div className="absolute top-12 right-0 left-0 overflow-hidden rounded-xl border border-line bg-surface shadow-lg">
            {results.length == 0 ? (
              <p className="px-4 py-3 text-sm text-fg-muted">No results for &quot;{query.trim()}&quot;.</p>
            ) : (
              <ul>
                {results.map((item) => (
                  <li key={`${item.kind}-${item.id}`}>
                    <Link
                      href={item.href}
                      onClick={close}
                      className="flex items-center justify-between gap-3 px-4 py-2.5 hover:bg-surface-muted focus:bg-surface-muted focus:outline-none"
                    >
                      <span className="min-w-0">
                        <span className="block truncate text-sm font-medium text-fg">{item.title}</span>
                        <span className="block truncate text-xs text-fg-muted">{item.subtitle}</span>
                      </span>
                      <Badge>{item.kind}</Badge>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="ml-auto flex items-center gap-1">
        <ThemeToggle />
        <Dropdown
          label={
            <span className="text-left leading-tight">
              <span className="block text-sm font-medium">{user.name}</span>
              <span className="block text-xs text-fg-muted capitalize">{user.role}</span>
            </span>
          }
        >
          <Link href="/settings" role="menuitem" className={menuItemClass}>
            <FiSettings aria-hidden className="size-4" /> Settings
          </Link>
          <form action={logoutAction}>
            <button type="submit" role="menuitem" className={menuItemClass}>
              <FiLogOut aria-hidden className="size-4" /> Sign out
            </button>
          </form>
        </Dropdown>
      </div>
    </header>
  );
}
