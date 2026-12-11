import { AlertTriangle, CircleAlert, Trash2 } from "lucide-react";
import { useState } from "react";
import { Card, CardHeader } from "@/components/ui/card";
import { Disclosure } from "@/components/ui/disclosure";
import { EmptyState } from "@/components/ui/empty-state";
import { Field, FormActions, FormGrid } from "@/components/ui/field";
import { Input, NativeSelect } from "@/components/ui/input";
import { RowAction } from "@/components/ui/row-action";
import { SubmitButton } from "@/components/ui/submit-button";
import { useCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { removeBudgetAction, setBudgetAction } from "@/modules/finance/actions";
import { CategorySelect } from "@/modules/finance/components/category-select";
import { useFormatMoney, useFormatMonth, useFormatShare } from "@/modules/finance/lib/format";
import { budgetStatuses, type BudgetState } from "@/modules/finance/lib/report";
import { reportsCopy } from "@/modules/finance/pages/reports/copy";
import type { Budget, Category, ExpenseEntry } from "@/modules/finance/types";

const fill: Record<BudgetState, string> = { ok: "bg-chart-1", near: "bg-chart-warning", over: "bg-coral-ink" };

/** One meter per budget for a chosen month, and the form that sets them. */
export function Budgets({
  expenses,
  categories,
  budgets,
  months,
}: {
  expenses: ExpenseEntry[];
  categories: Category[];
  budgets: Budget[];
  /** The months of the period, oldest first; the latest is shown first. */
  months: string[];
}) {
  const t = useCopy(reportsCopy);
  const formatMoney = useFormatMoney();
  const formatMonth = useFormatMonth();
  const formatShare = useFormatShare();
  const [chosen, setChosen] = useState<string | null>(null);
  const month = chosen && months.includes(chosen) ? chosen : months[months.length - 1];
  const statuses = budgetStatuses(expenses, categories, budgets, month);

  return (
    <Card>
      <CardHeader title={t.budgets} description={t.budgetsDetail} />
      <Field label={t.month} span="auto" className="mb-5 max-w-48">
        <NativeSelect value={month} onChange={(event) => setChosen(event.target.value)}>
          {[...months].reverse().map((key) => (
            <option key={key} value={key}>
              {formatMonth(key)}
            </option>
          ))}
        </NativeSelect>
      </Field>

      {statuses.length ? (
        <ul className="grid gap-4">
          {statuses.map(({ budget, category, spent, share, state }) => {
            const name = category?.name ?? t.overall;
            return (
              <li key={budget.id} className="grid gap-1.5">
                <div className="flex items-center justify-between gap-3 text-[13px]">
                  <span className="min-w-0 truncate font-semibold">{name}</span>
                  <RowAction action={removeBudgetAction} id={budget.id} label={`${t.removeBudget}: ${name}`}>
                    <Trash2 size={14} />
                  </RowAction>
                </div>
                <div
                  role="meter"
                  aria-label={name}
                  aria-valuemin={0}
                  aria-valuemax={budget.monthlyAmount}
                  aria-valuenow={spent}
                  aria-valuetext={`${formatShare(share)}: ${t.spentOf(formatMoney(spent), formatMoney(budget.monthlyAmount))}`}
                  className="h-3 overflow-hidden rounded-full bg-surface-sunk"
                >
                  <div className={cn("h-full rounded-full", fill[state])} style={{ width: `${Math.min(share, 1) * 100}%` }} />
                </div>
                <p className="flex flex-wrap items-center justify-between gap-x-3 font-mono text-[11px] text-ink-soft">
                  <span className="flex items-center gap-1.5">
                    {state === "over" ? <CircleAlert size={13} className="text-coral-ink" aria-hidden="true" /> : null}
                    {state === "near" ? <AlertTriangle size={13} className="text-chart-warning" aria-hidden="true" /> : null}
                    {formatShare(share)}
                    {state === "ok" ? null : ` · ${state === "over" ? t.over : t.near}`}
                  </span>
                  <span className="tabular-nums text-ink">
                    {t.spentOf(formatMoney(spent), formatMoney(budget.monthlyAmount))}
                  </span>
                </p>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState>{t.noBudgets}</EmptyState>
      )}

      <Disclosure variant="inline" title={t.setBudget} className="mt-5">
        <FormGrid action={setBudgetAction}>
          <Field label={t.budgetCategory} span="full">
            <CategorySelect categories={categories.filter((candidate) => !candidate.archived)} placeholder={t.overall} />
          </Field>
          <Field label={t.monthlyAmount} span="full">
            <Input name="monthlyAmount" type="number" min="0.01" step="0.01" inputMode="decimal" required />
          </Field>
          <FormActions>
            <SubmitButton>{t.save}</SubmitButton>
          </FormActions>
        </FormGrid>
      </Disclosure>
    </Card>
  );
}
