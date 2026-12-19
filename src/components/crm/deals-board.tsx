"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { DeleteButton } from "@/components/crm/delete-button";
import { Card } from "@/components/ui/card";
import { deleteDealAction, moveDealAction } from "@/lib/actions/crm";
import { DEAL_STAGES } from "@/lib/constants";
import { formatCurrency, formatDate } from "@/lib/format";
import type { Deal, DealStage } from "@/types";

interface Props {
  deals: Deal[];
  /** customerId -> company name */
  companies: Record<string, string>;
  /** ids of deals the current user may move or delete */
  editableIds: string[];
}

export function DealsBoard({ deals: serverDeals, companies, editableIds }: Props) {
  // Show a move instantly; the server copy catches up after revalidation.
  const [moved, setMoved] = useState<Record<string, DealStage>>({});
  const [, startTransition] = useTransition();
  const deals = serverDeals.map((d) => ({ ...d, stage: moved[d.id] ?? d.stage }));

  const moveDeal = (id: string, stage: DealStage) => {
    setMoved((m) => ({ ...m, [id]: stage }));
    startTransition(() => moveDealAction(id, stage));
  };

  return (
    <div className="flex gap-4 overflow-x-auto pb-2">
      {DEAL_STAGES.map((stage) => {
        const column = deals.filter((d) => d.stage == stage.id);
        const total = column.reduce((sum, d) => sum + d.value, 0);
        return (
          <section
            key={stage.id}
            aria-label={stage.label}
            className="w-64 shrink-0 rounded-xl bg-surface-muted p-3"
          >
            <h2 className="text-sm font-semibold text-fg">
              {stage.label} <span className="font-normal text-fg-muted">({column.length})</span>
            </h2>
            <p className="mb-3 text-xs text-fg-muted">{formatCurrency(total)}</p>

            <div className="space-y-3">
              {column.length == 0 && <p className="text-xs text-fg-muted">No deals in this stage.</p>}
              {column.map((deal) => {
                const editable = editableIds.includes(deal.id);
                return (
                  <Card key={deal.id} className="space-y-2 p-3">
                    <p className="text-sm font-medium text-fg">{deal.title}</p>
                    <Link href={`/customers/${deal.customerId}`} className="block text-xs text-fg-muted hover:text-accent">
                      {companies[deal.customerId]}
                    </Link>
                    <p className="text-sm text-fg">
                      {formatCurrency(deal.value)}{" "}
                      <span className="text-xs text-fg-muted">· {formatDate(deal.closingDate)}</span>
                    </p>
                    {editable ? (
                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Move ${deal.title} to another stage`}
                          value={deal.stage}
                          onChange={(e) => moveDeal(deal.id, e.target.value as DealStage)}
                          className="h-8 min-w-0 flex-1 rounded-md border border-line bg-surface px-2 text-xs text-fg"
                        >
                          {DEAL_STAGES.map((s) => (
                            <option key={s.id} value={s.id}>
                              {s.label}
                            </option>
                          ))}
                        </select>
                        <DeleteButton action={deleteDealAction} id={deal.id} confirmText={`Delete the deal "${deal.title}"?`} />
                      </div>
                    ) : (
                      <p className="text-xs text-fg-muted">View only</p>
                    )}
                  </Card>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}
