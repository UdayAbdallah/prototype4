import type { Metadata } from "next";
import Link from "next/link";
import { FiArrowDown, FiArrowUp } from "react-icons/fi";
import { AddCustomerButton } from "@/components/crm/forms";
import { DeleteButton } from "@/components/crm/delete-button";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Input } from "@/components/ui/input";
import { Pagination } from "@/components/ui/pagination";
import { Select } from "@/components/ui/select";
import { Table, Td, Th } from "@/components/ui/table";
import { deleteCustomerAction } from "@/lib/actions/crm";
import { CUSTOMER_STATUS } from "@/lib/constants";
import { getCustomers } from "@/lib/data";
import { canModify } from "@/lib/permissions";
import { requireUser } from "@/lib/session";
import type { Customer } from "@/types";

export const metadata: Metadata = { title: "Customers" };

const PER_PAGE = 8;
type SortKey = "name" | "company" | "email" | "status";
const columns: { key: SortKey; label: string }[] = [
  { key: "name", label: "Name" },
  { key: "company", label: "Company" },
  { key: "email", label: "Email" },
];

const sortValue = (c: Customer, key: SortKey) =>
  (key == "company" ? c.company.name : c[key]).toLowerCase();

type Params = { q?: string; status?: string; sort?: string; dir?: string; page?: string };

export default async function CustomersPage({ searchParams }: { searchParams: Promise<Params> }) {
  const user = await requireUser();
  const sp = await searchParams;
  const q = (sp.q ?? "").trim();
  const status = sp.status && sp.status in CUSTOMER_STATUS ? sp.status : "";
  const sort = (["name", "company", "email", "status"].includes(sp.sort ?? "") ? sp.sort : "name") as SortKey;
  const dir = sp.dir == "desc" ? "desc" : "asc";

  const needle = q.toLowerCase();
  const filtered = (await getCustomers())
    .filter((c) => !status || c.status == status)
    .filter((c) => `${c.name} ${c.company.name} ${c.email} ${c.phone}`.toLowerCase().includes(needle))
    .sort((a, b) => sortValue(a, sort).localeCompare(sortValue(b, sort)) * (dir == "desc" ? -1 : 1));

  const pageCount = Math.max(1, Math.ceil(filtered.length / PER_PAGE));
  const page = Math.min(Math.max(Number(sp.page) || 1, 1), pageCount);
  const rows = filtered.slice((page - 1) * PER_PAGE, page * PER_PAGE);

  // Builds a /customers URL that keeps the current search, filter and sort.
  const href = (over: Record<string, string | undefined>) => {
    const params = new URLSearchParams();
    const merged = { q, status, sort, dir, page: String(page), ...over };
    for (const [k, v] of Object.entries(merged)) if (v) params.set(k, v);
    return `/customers?${params.toString()}`;
  };

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-fg">Customers</h1>
          <p className="mt-1 text-sm text-fg-muted">{filtered.length} customers match.</p>
        </div>
        <AddCustomerButton />
      </header>

      <form method="get" className="flex flex-wrap items-end gap-3">
        <input type="hidden" name="sort" value={sort} />
        <input type="hidden" name="dir" value={dir} />
        <div className="min-w-56 flex-1">
          <Input label="Search" name="q" type="search" defaultValue={q} placeholder="Name, company, email or phone" />
        </div>
        <div className="w-40">
          <Select label="Status" name="status" defaultValue={status}>
            <option value="">All</option>
            {Object.entries(CUSTOMER_STATUS).map(([id, s]) => (
              <option key={id} value={id}>
                {s.label}
              </option>
            ))}
          </Select>
        </div>
        <Button type="submit" variant="secondary">
          Apply
        </Button>
      </form>

      <Card>
        {rows.length == 0 ? (
          <EmptyState
            title="No customers found"
            description="Try a different search or status, or add a new customer."
          />
        ) : (
          <Table>
            <thead>
              <tr>
                {columns.map((col) => (
                  <Th key={col.key} aria-sort={sort == col.key ? (dir == "asc" ? "ascending" : "descending") : undefined}>
                    <Link
                      href={href({ sort: col.key, dir: sort == col.key && dir == "asc" ? "desc" : "asc", page: undefined })}
                      className="inline-flex items-center gap-1 hover:text-fg"
                    >
                      {col.label}
                      {sort == col.key && (dir == "asc" ? <FiArrowUp aria-hidden /> : <FiArrowDown aria-hidden />)}
                    </Link>
                  </Th>
                ))}
                <Th>Phone</Th>
                <Th>
                  <Link
                    href={href({ sort: "status", dir: sort == "status" && dir == "asc" ? "desc" : "asc", page: undefined })}
                    className="inline-flex items-center gap-1 hover:text-fg"
                  >
                    Status
                    {sort == "status" && (dir == "asc" ? <FiArrowUp aria-hidden /> : <FiArrowDown aria-hidden />)}
                  </Link>
                </Th>
                <Th className="text-right">Actions</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className="border-t border-line">
                  <Td className="font-medium">{c.name}</Td>
                  <Td>{c.company.name}</Td>
                  <Td className="text-fg-muted">{c.email}</Td>
                  <Td className="whitespace-nowrap text-fg-muted">{c.phone}</Td>
                  <Td>
                    <Badge tone={CUSTOMER_STATUS[c.status].tone}>{CUSTOMER_STATUS[c.status].label}</Badge>
                  </Td>
                  <Td>
                    <div className="flex items-center justify-end gap-1">
                      <Link
                        href={`/customers/${c.id}`}
                        className="inline-flex h-8 items-center rounded-lg border border-line px-3 text-sm font-medium text-fg hover:bg-surface-muted"
                      >
                        View details
                      </Link>
                      {canModify(user, c) && (
                        <DeleteButton
                          action={deleteCustomerAction}
                          id={c.id}
                          confirmText={`Delete ${c.name} and all of their deals, tasks and activity?`}
                        />
                      )}
                    </div>
                  </Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
        <Pagination page={page} pageCount={pageCount} href={(p) => href({ page: String(p) })} />
      </Card>
    </>
  );
}
