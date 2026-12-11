import { ChevronRight } from "lucide-react";
import { useState } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { useCopy } from "@/lib/i18n";
import { useFormatMoney, useFormatShare } from "@/modules/finance/lib/format";
import { breakdown, categoryPath, type BreakdownRow } from "@/modules/finance/lib/report";
import { reportsCopy } from "@/modules/finance/pages/reports/copy";
import type { Category, ExpenseEntry } from "@/modules/finance/types";

/**
 * Where the money went, one level of the category tree at a time, as ranked
 * bars. A branch with spending under it opens its own level; the breadcrumb
 * goes back up, never above `root` (the category the page is filtered to).
 */
export function Breakdown({
  expenses,
  categories,
  root,
}: {
  expenses: ExpenseEntry[];
  categories: Category[];
  root: string | null;
}) {
  const t = useCopy(reportsCopy);
  const formatMoney = useFormatMoney();
  const formatShare = useFormatShare();
  const [parentId, setParentId] = useState(root);

  const rows = breakdown(expenses, categories, parentId);
  const path = categoryPath(categories, parentId);
  const crumbs = path.slice(Math.max(0, path.findIndex((category) => category.id === root)));
  const largest = rows[0]?.amount ?? 0;
  const name = (row: BreakdownRow) =>
    row.kind === "uncategorised" ? t.uncategorised : row.kind === "direct" ? t.direct(row.category.name) : row.category.name;

  return (
    <Card>
      <CardHeader title={t.breakdown} description={t.breakdownDetail} />
      <nav aria-label={t.breakdown} className="mb-4 flex flex-wrap items-center gap-1 text-[12.5px] font-semibold">
        {root ? null : <Crumb label={t.allSpending} current={parentId === null} onClick={() => setParentId(null)} />}
        {crumbs.map((category) => (
          <span key={category.id} className="flex items-center gap-1">
            {root === category.id ? null : <ChevronRight size={14} className="text-ink-faint" aria-hidden="true" />}
            <Crumb label={category.name} current={category.id === parentId} onClick={() => setParentId(category.id)} />
          </span>
        ))}
      </nav>
      {rows.length ? (
        <ol className="grid gap-3">
          {rows.map((row) => {
            const content = (
              <>
                <span className="flex items-baseline justify-between gap-3 text-[13px]">
                  <span className="min-w-0 truncate font-semibold">
                    {name(row)}
                    <span className="ml-2 font-mono text-[11px] font-normal text-ink-soft">{formatShare(row.share)}</span>
                  </span>
                  <strong className="shrink-0 font-mono font-semibold tabular-nums">{formatMoney(row.amount)}</strong>
                </span>
                <span className="mt-1.5 flex h-3 items-center">
                  <span
                    className="h-full rounded-r-[4px] bg-chart-2"
                    style={{ width: `${Math.max((row.amount / largest) * 100, 0.5)}%` }}
                  />
                  {row.kind === "branch" && row.drillable ? (
                    <ChevronRight size={14} className="ml-1 text-ink-soft" aria-hidden="true" />
                  ) : null}
                </span>
              </>
            );
            const key = row.kind === "uncategorised" ? "uncategorised" : `${row.kind}-${row.category.id}`;
            return (
              <li key={key}>
                {row.kind === "branch" && row.drillable ? (
                  <button
                    type="button"
                    onClick={() => setParentId(row.category.id)}
                    className="block w-full rounded-sm text-left hover:bg-surface-sunk focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    {content}
                  </button>
                ) : (
                  <div>{content}</div>
                )}
              </li>
            );
          })}
        </ol>
      ) : (
        <EmptyState>{t.noData}</EmptyState>
      )}
    </Card>
  );
}

function Crumb({ label, current, onClick }: { label: string; current: boolean; onClick: () => void }) {
  return current ? (
    <span aria-current="page" className="rounded-sm bg-yellow px-1.5 py-0.5 text-on-accent">
      {label}
    </span>
  ) : (
    <button type="button" onClick={onClick} className="underline decoration-2 underline-offset-4 hover:decoration-yellow">
      {label}
    </button>
  );
}
