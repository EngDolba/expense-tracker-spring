import { CategoryAnalysisCard } from "@/components/finance/category-analysis-card";
import { CsvExportLink } from "@/components/finance/register-cells";
import { DatabaseNotice, PageLoading } from "@/components/layout/page-states";
import { Card, CardHeader } from "@/components/ui/card";
import { PageColumns, Stack } from "@/components/ui/layout";
import { NewItemLink, PageHeader } from "@/components/ui/page-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { useFormatMoney } from "@/lib/format";
import { useCopy } from "@/lib/i18n";
import { sumAmounts, totalsByCategory } from "@/lib/ledger";
import { useExpensesPage } from "@/lib/queries";
import { useTitle } from "@/lib/use-title";
import { expensesCopy } from "@/pages/expenses/copy";
import { EntryRegister } from "@/pages/expenses/entry-register";
import { QuickEntryForm } from "@/pages/expenses/quick-entry-form";
import { RulesCard } from "@/pages/expenses/rules-card";

export default function ExpensesPage() {
  useTitle("Expenses");
  const t = useCopy(expensesCopy);
  const formatMoney = useFormatMoney();
  const { data, loading, unavailable } = useExpensesPage();
  if (loading) return <PageLoading />;

  const expenses = data.entries.filter((entry) => entry.type === "EXPENSE");
  const income = data.entries.filter((entry) => entry.type === "INCOME");
  const expenseTotal = sumAmounts(expenses);
  const incomeTotal = sumAmounts(income);
  const net = incomeTotal - expenseTotal;

  return (
    <>
      <PageHeader
        eyebrow={t.eyebrow}
        badge={t.entryCount(data.entries.length)}
        title={t.expenses}
        description={t.description}
        actions={<NewItemLink href="#new-entry">{t.newEntry}</NewItemLink>}
      />
      {unavailable ? <DatabaseNotice /> : null}

      <StatGrid>
        <StatCard
          label={t.totalExpenses}
          value={formatMoney(expenseTotal)}
          detail={t.entryCount(expenses.length)}
          tone="coral"
        />
        <StatCard
          label={t.totalIncome}
          value={formatMoney(incomeTotal)}
          detail={t.entryCount(income.length)}
          tone="mint"
        />
        <StatCard label={t.net} value={formatMoney(net)} detail={t.netDetail} tone={net >= 0 ? "mint" : "coral"} />
        <StatCard
          label={t.autoRules}
          value={String(data.rules.filter((rule) => rule.enabled).length)}
          detail={t.activeRules}
          tone="sky"
        />
      </StatGrid>

      <PageColumns>
        <Card>
          <CardHeader
            title={t.register}
            description={t.registerDetail}
            actions={<CsvExportLink href="/api/exports/expenses" />}
          />
          <EntryRegister entries={data.entries} />
        </Card>

        <Stack>
          <Card id="new-entry">
            <CardHeader title={t.quickEntry} description={t.quickEntryDetail} />
            <QuickEntryForm categories={data.categories} />
          </Card>
          <CategoryAnalysisCard
            title={t.analysis}
            description={t.analysisDetail}
            categories={data.categories}
            totals={totalsByCategory(expenses)}
            storageKey="expense-category-tree"
          />
          <RulesCard rules={data.rules} categories={data.categories} />
        </Stack>
      </PageColumns>
    </>
  );
}
