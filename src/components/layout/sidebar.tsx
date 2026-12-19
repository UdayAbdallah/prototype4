"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FiCheckSquare, FiDollarSign, FiHome, FiSettings, FiShield, FiUsers } from "react-icons/fi";
import { cn } from "@/lib/utils";

const links = [
  { href: "/dashboard", label: "Dashboard", icon: FiHome },
  { href: "/customers", label: "Customers", icon: FiUsers },
  { href: "/deals", label: "Deals", icon: FiDollarSign },
  { href: "/tasks", label: "Tasks", icon: FiCheckSquare },
  { href: "/settings", label: "Settings", icon: FiSettings },
];
const adminLink = { href: "/admin", label: "Admin", icon: FiShield };

export function Sidebar({ isAdmin }: { isAdmin: boolean }) {
  const pathname = usePathname();
  const items = isAdmin ? [...links, adminLink] : links;

  return (
    <aside className="flex shrink-0 flex-col gap-3 border-b border-line bg-surface p-3 md:sticky md:top-0 md:h-screen md:w-56 md:border-r md:border-b-0 md:p-4">
      <span className="px-2 text-lg font-semibold tracking-tight text-fg">Cliently</span>

      <nav aria-label="Main" className="flex gap-1 overflow-x-auto md:flex-col">
        {items.map(({ href, label, icon: Icon }) => {
          const active = pathname == href || pathname.startsWith(`${href}/`);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                active
                  ? "bg-surface-muted text-fg"
                  : "text-fg-muted hover:bg-surface-muted hover:text-fg",
              )}
            >
              <Icon aria-hidden className="size-4" />
              {label}
            </Link>
          );
        })}
      </nav>
    </aside>
  );
}
