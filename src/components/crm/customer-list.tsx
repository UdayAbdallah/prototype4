"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { CUSTOMER_STATUS } from "@/lib/constants";
import { cn } from "@/lib/utils";
import type { Customer, CustomerStatus } from "@/types";

type Filter = "all" | CustomerStatus;
const filters: Filter[] = ["all", "active", "lead", "inactive"];

export function CustomerList({ customers }: { customers: Customer[] }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("all");

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return customers.filter((c) => {
      if (filter != "all" && c.status != filter) return false;
      return `${c.name} ${c.company.name} ${c.email}`.toLowerCase().includes(needle);
    });
  }, [customers, query, filter]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-3">
        <label className="sr-only" htmlFor="customer-search">
          Search customers
        </label>
        <input
          id="customer-search"
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search name, company or email"
          className="h-10 min-w-56 flex-1 rounded-lg border border-line bg-surface px-3 text-sm text-fg placeholder:text-fg-muted/60 focus:border-accent focus:ring-2 focus:ring-accent/30 focus:outline-none"
        />
        <div className="flex gap-1" role="group" aria-label="Filter by status">
          {filters.map((f) => (
            <button
              key={f}
              type="button"
              aria-pressed={filter == f}
              onClick={() => setFilter(f)}
              className={cn(
                "h-10 rounded-lg px-3 text-sm font-medium capitalize transition-colors",
                filter == f
                  ? "bg-accent text-accent-fg"
                  : "border border-line bg-surface text-fg-muted hover:bg-surface-muted",
              )}
            >
              {f}
            </button>
          ))}
        </div>
      </div>

      <Card>
        {visible.length == 0 ? (
          <p className="p-5 text-sm text-fg-muted">No customers match your search.</p>
        ) : (
          <ul className="divide-y divide-line">
            {visible.map((c) => {
              const status = CUSTOMER_STATUS[c.status];
              return (
                <li key={c.id}>
                  <Link
                    href={`/customers/${c.id}`}
                    className="flex items-center justify-between gap-4 px-5 py-4 transition-colors hover:bg-surface-muted"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium text-fg">{c.name}</p>
                      <p className="truncate text-sm text-fg-muted">
                        {c.company.name} · {c.company.industry}
                      </p>
                    </div>
                    <div className="flex shrink-0 flex-col items-end gap-1">
                      <Badge tone={status.tone}>{status.label}</Badge>
                      <span className="hidden text-xs text-fg-muted sm:block">
                        {c.company.location}
                      </span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </Card>
    </div>
  );
}
