import { DatabaseNotice, PageLoading } from "@/components/layout/page-states";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageColumns, Stack } from "@/components/ui/layout";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { Metric, StatCard, StatGrid } from "@/components/ui/stat-card";
import { Table, TableCell, TableHeaderCell, TableRow } from "@/components/ui/table";
import { useCopy } from "@/lib/i18n";
import { useTitle } from "@/lib/use-title";
import { CategoryAnalysisCard } from "@/modules/finance/components/category-analysis-card";
import { TrendChart } from "@/modules/finance/components/trend-chart";
import { useFormatMoney } from "@/modules/finance/lib/format";
import { dashboardCopy } from "@/modules/finance/pages/dashboard/copy";
import { useDashboardData } from "@/modules/finance/queries";

export default function DashboardPage() {
  useTitle("Overview");
  const t = useCopy(dashboardCopy);
  const formatMoney = useFormatMoney();
  const { data, loading, unavailable } = useDashboardData();
  if (loading) return <PageLoading />;

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.dashboard} description={t.description} />
      {unavailable ? <DatabaseNotice /> : null}

      <StatGrid>
        <StatCard
          label={t.personalExpenses}
          value={formatMoney(data.expenseTotal)}
          detail={t.entryCount(data.expenseCount)}
          tone="coral"
        />
        <StatCard label={t.income} value={formatMoney(data.incomeTotal)} detail={t.incomeDetail} tone="mint" />
        <StatCard
          label={t.outstanding}
          value={formatMoney(data.outstanding)}
          detail={t.outstandingDetail}
          tone="violet"
        />
        <StatCard
          label={t.accountTotal}
          value={formatMoney(data.accountGelTotal)}
          detail={t.accountTotalDetail}
          tone="sky"
        />
      </StatGrid>

      {data.missingRates.length ? (
        <Notice kind="warning" className="mb-6">
          {t.missingRate}
          {data.missingRates.join(", ")}
        </Notice>
      ) : null}

      <PageColumns>
        <Stack>
          <Card>
            <CardHeader
              title={t.trend}
              description={t.trendDetail}
              actions={
                <>
                  <Badge tone="coral">{t.expense}</Badge>
                  <Badge tone="mint">{t.income}</Badge>
                </>
              }
            />
            <TrendChart data={data.trend} />
          </Card>

          <Card>
            <CardHeader title={t.accounts} description={t.accountsDetail} />
            {data.accountSummaries.length ? (
              <Table>
                <thead>
                  <TableRow>
                    <TableHeaderCell>{t.account}</TableHeaderCell>
                    <TableHeaderCell>{t.currency}</TableHeaderCell>
                    <TableHeaderCell numeric>{t.balance}</TableHeaderCell>
                    <TableHeaderCell numeric>GEL</TableHeaderCell>
                  </TableRow>
                </thead>
                <tbody>
                  {data.accountSummaries.map((account) => (
                    <TableRow key={account.id}>
                      <TableCell className="font-semibold">{account.name}</TableCell>
                      <TableCell>
                        <Badge tone="sky">{account.currency}</Badge>
                      </TableCell>
                      <TableCell numeric>{formatMoney(account.balance, account.currency)}</TableCell>
                      <TableCell numeric>{account.gelValue === null ? "—" : formatMoney(account.gelValue)}</TableCell>
                    </TableRow>
                  ))}
                </tbody>
              </Table>
            ) : (
              <EmptyState>{t.noData}</EmptyState>
            )}
            <div className="mt-5 grid gap-5 border-t-2 border-border pt-5 sm:grid-cols-2">
              <Metric
                label={t.accountsTracked}
                value={String(data.accountSummaries.length)}
                detail={t.nativeBalances}
                tone="sky"
              />
              <Metric
                label={t.missingRates}
                value={String(data.missingRates.length)}
                detail={data.missingRates.length ? data.missingRates.join(", ") : t.allCurrent}
                tone={data.missingRates.length ? "yellow" : "mint"}
              />
            </div>
          </Card>
        </Stack>

        <CategoryAnalysisCard
          title={t.branches}
          description={t.branchesDetail}
          categories={data.categories}
          totals={data.categoryTotals}
          storageKey="dashboard-category-tree"
        />
      </PageColumns>
    </>
  );
}
