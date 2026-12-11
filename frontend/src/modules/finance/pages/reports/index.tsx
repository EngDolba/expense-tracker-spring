import { useSearchParams } from "react-router";
import { DatabaseNotice, PageLoading } from "@/components/layout/page-states";
import { Card, CardHeader } from "@/components/ui/card";
import { PageColumns, Stack } from "@/components/ui/layout";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { useCopy } from "@/lib/i18n";
import { useTitle } from "@/lib/use-title";
import { cn } from "@/lib/utils";
import { useFormatMoney, useFormatShare } from "@/modules/finance/lib/format";
import {
  budgetsInScope,
  cashFlow,
  expensesOf,
  inBranch,
  readRange,
  spendingByMonth,
  type DateRange,
} from "@/modules/finance/lib/report";
import { EntryRegister } from "@/modules/finance/components/entry-register";
import { Breakdown } from "@/modules/finance/pages/reports/breakdown";
import { Budgets } from "@/modules/finance/pages/reports/budgets";
import { reportsCopy } from "@/modules/finance/pages/reports/copy";
import { ReportFilters } from "@/modules/finance/pages/reports/filters";
import { SpendingChart } from "@/modules/finance/pages/reports/spending-chart";
import { useFinanceReport } from "@/modules/finance/queries";

/** Today on this device, as an ISO date. */
function today() {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
}

/**
 * The expense ledger's analysis: cash flow, spending over time, where it went
 * and the budgets, for one period and category branch. The filters live in
 * the address (?from=&to=&category=), so a view can be bookmarked or shared.
 */
export default function ReportsPage() {
  useTitle("Reports");
  const t = useCopy(reportsCopy);
  const formatMoney = useFormatMoney();
  const formatShare = useFormatShare();
  const [params, setParams] = useSearchParams();
  const now = today();
  const range = readRange(params.get("from"), params.get("to"), now);
  const { data, loading, unavailable, refreshing } = useFinanceReport(range);
  if (loading) return <PageLoading />;

  const requested = params.get("category");
  const categoryId = data.categories.some((category) => category.id === requested) ? requested : null;
  const entries = inBranch(data.entries, data.categories, categoryId);
  const expenses = expensesOf(entries);
  const flow = cashFlow(entries);
  const months = spendingByMonth(expenses, range).map((month) => month.key);
  const budgets = budgetsInScope(data.budgets, data.categories, categoryId);
  const chartBudget = data.budgets.find((budget) => budget.categoryId === categoryId)?.monthlyAmount ?? null;

  const update = (changes: Record<string, string | null>) =>
    setParams(
      (current) => {
        const next = new URLSearchParams(current);
        for (const [key, value] of Object.entries(changes)) {
          if (value) next.set(key, value);
          else next.delete(key);
        }
        return next;
      },
      { replace: true },
    );
  const setRange = (next: DateRange) => {
    if (next.from <= next.to) update({ from: next.from, to: next.to });
  };

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.reports} description={t.description} />
      {unavailable ? <DatabaseNotice /> : null}

      <ReportFilters
        range={range}
        today={now}
        categories={data.categories}
        categoryId={categoryId}
        onRange={setRange}
        onCategory={(category) => update({ category })}
      />

      <div className={cn("transition-opacity", refreshing && "opacity-60")} aria-busy={refreshing}>
        <StatGrid>
          <StatCard label={t.income} value={formatMoney(flow.income)} tone="mint" />
          <StatCard
            label={t.expenses}
            value={formatMoney(flow.expenses)}
            detail={t.entryCount(expenses.length)}
            tone="coral"
          />
          <StatCard
            label={t.net}
            value={formatMoney(flow.net)}
            detail={
              flow.savedShare === null ? t.noIncome : flow.net < 0 ? t.overspent : t.kept(formatShare(flow.savedShare))
            }
            tone="sky"
          />
          <StatCard
            label={t.monthlyAverage}
            value={formatMoney(months.length ? flow.expenses / months.length : 0)}
            detail={t.months(months.length)}
            tone="violet"
          />
        </StatGrid>

        <PageColumns>
          <Stack>
            <SpendingChart
              key={`${range.from}:${range.to}`}
              expenses={expenses}
              range={range}
              monthlyBudget={chartBudget}
            />
            <Breakdown key={categoryId ?? "all"} expenses={expenses} categories={data.categories} root={categoryId} />
          </Stack>
          <Budgets
            expenses={expenses}
            categories={data.categories}
            budgets={budgets}
            months={months.length ? months : [range.to.slice(0, 7)]}
          />
        </PageColumns>

        <Card className="mt-6">
          <CardHeader title={t.records} description={t.recordsDetail} />
          <EntryRegister entries={entries} />
        </Card>
      </div>
    </>
  );
}
