import type { Metadata } from "next";
import { DealsBoard } from "@/components/crm/deals-board";
import { AddDealButton } from "@/components/crm/forms";
import { getCustomers, getDeals } from "@/lib/data";
import { canModify } from "@/lib/permissions";
import { requireUser } from "@/lib/session";

export const metadata: Metadata = { title: "Deals" };

export default async function DealsPage() {
  const user = await requireUser();
  const [deals, customers] = await Promise.all([getDeals(), getCustomers()]);
  const companies = Object.fromEntries(customers.map((c) => [c.id, c.company.name]));
  const editableIds = deals.filter((d) => canModify(user, d)).map((d) => d.id);

  return (
    <>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-fg">Deals</h1>
          <p className="mt-1 text-sm text-fg-muted">
            {user.role == "admin"
              ? "You can move and delete every deal."
              : "You can move and delete the deals you created. Other deals are view only."}
          </p>
        </div>
        <AddDealButton customers={customers.map((c) => ({ id: c.id, name: `${c.name} (${c.company.name})` }))} />
      </header>
      <DealsBoard deals={deals} companies={companies} editableIds={editableIds} />
    </>
  );
}
