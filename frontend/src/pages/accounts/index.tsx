import { DatabaseNotice, PageLoading } from "@/components/layout/page-states";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { PageColumns, Stack } from "@/components/ui/layout";
import { Notice } from "@/components/ui/notice";
import { NewItemLink, PageHeader } from "@/components/ui/page-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { useFormatMoney } from "@/lib/format";
import { useCopy } from "@/lib/i18n";
import { gelValuation, latestGelRates } from "@/lib/ledger";
import { useAccountsPage } from "@/lib/queries";
import { useTitle } from "@/lib/use-title";
import { AccountCard } from "@/pages/accounts/account-card";
import { AccountForm } from "@/pages/accounts/account-form";
import { accountsCopy } from "@/pages/accounts/copy";
import { MovementForms } from "@/pages/accounts/movement-forms";
import { MovementHistory } from "@/pages/accounts/movement-history";

export default function AccountsPage() {
  useTitle("Accounts");
  const t = useCopy(accountsCopy);
  const formatMoney = useFormatMoney();
  const { data, loading, unavailable } = useAccountsPage();
  if (loading) return <PageLoading />;

  const gelRates = latestGelRates(data.rates);
  const valuation = gelValuation(data.accounts, gelRates);
  const events = data.accounts
    .flatMap((account) => account.events.map((event) => ({ ...event, account })))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 250);

  return (
    <>
      <PageHeader
        eyebrow={t.eyebrow}
        title={t.accounts}
        description={t.description}
        actions={<NewItemLink href="#new-account">{t.newAccount}</NewItemLink>}
      />
      {unavailable ? <DatabaseNotice /> : null}

      <StatGrid>
        <StatCard label={t.accountCount} value={String(data.accounts.length)} detail={t.allTypes} tone="sky" />
        <StatCard label={t.gelValuation} value={formatMoney(valuation.total)} detail={t.latestRates} tone="yellow" />
        <StatCard
          label={t.currencies}
          value={String(new Set(data.accounts.map((account) => account.currency)).size)}
          tone="violet"
        />
        <StatCard label={t.movements} value={String(events.length)} detail={t.latestRegister} tone="mint" />
      </StatGrid>

      {valuation.missing.length ? (
        <Notice kind="warning" className="mb-6">
          {t.missingGelRate}
          {valuation.missing.join(", ")}
        </Notice>
      ) : null}

      <PageColumns>
        <Stack>
          <Card>
            <CardHeader title={t.register} description={t.registerDetail} />
            {data.accounts.length ? (
              <div className="grid gap-4 md:grid-cols-2">
                {data.accounts.map((account) => (
                  <AccountCard key={account.id} account={account} gelRate={gelRates.get(account.currency)} />
                ))}
              </div>
            ) : (
              <EmptyState>{t.noData}</EmptyState>
            )}
          </Card>
          <MovementHistory events={events} />
        </Stack>

        <Stack>
          <AccountForm />
          <MovementForms accounts={data.accounts} />
        </Stack>
      </PageColumns>
    </>
  );
}
