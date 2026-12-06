import { CategoryAnalysisCard } from "@/components/finance/category-analysis-card";
import { DatabaseNotice, PageLoading } from "@/components/layout/page-states";
import { Card, CardHeader } from "@/components/ui/card";
import { PageColumns, Stack } from "@/components/ui/layout";
import { NewItemLink, PageHeader } from "@/components/ui/page-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { useFormatMoney } from "@/lib/format";
import { useCopy } from "@/lib/i18n";
import { sumAmounts, totalsByCategory } from "@/lib/ledger";
import { useObligationsPage } from "@/lib/queries";
import { useTitle } from "@/lib/use-title";
import { obligationsCopy } from "@/pages/obligations/copy";
import { MovementForm } from "@/pages/obligations/movement-form";
import { ObligationRegister } from "@/pages/obligations/obligation-register";
import { PartiesCard } from "@/pages/obligations/parties-card";

export default function ObligationsPage() {
  useTitle("Obligations");
  const t = useCopy(obligationsCopy);
  const formatMoney = useFormatMoney();
  const { data, loading, unavailable } = useObligationsPage();
  if (loading) return <PageLoading />;

  const outlays = data.entries.filter((entry) => entry.type === "OUTLAY");
  const paid = sumAmounts(outlays);
  const reimbursed = sumAmounts(data.entries.filter((entry) => entry.type === "REIMBURSEMENT"));
  const outstanding = paid - reimbursed;

  return (
    <>
      <PageHeader
        eyebrow={t.eyebrow}
        title={t.obligations}
        description={t.description}
        actions={<NewItemLink href="#new-obligation">{t.newMovement}</NewItemLink>}
      />
      {unavailable ? <DatabaseNotice /> : null}

      <StatGrid>
        <StatCard label={t.youPaid} value={formatMoney(paid)} detail={t.entryCount(outlays.length)} tone="coral" />
        <StatCard label={t.reimbursed} value={formatMoney(reimbursed)} tone="mint" />
        <StatCard label={t.outstanding} value={formatMoney(outstanding)} tone={outstanding > 0 ? "violet" : "mint"} />
        <StatCard
          label={t.activeParties}
          value={String(data.parties.filter((party) => party.outstanding !== 0).length)}
          detail={`${data.parties.length} ${t.total}`}
          tone="sky"
        />
      </StatGrid>

      <PageColumns>
        <Card>
          <CardHeader title={t.register} description={t.registerDetail} />
          <ObligationRegister entries={data.entries} />
        </Card>

        <Stack>
          <Card id="new-obligation">
            <CardHeader title={t.movement} description={t.movementDetail} />
            <MovementForm parties={data.parties} cases={data.cases} categories={data.categories} />
          </Card>
          <PartiesCard parties={data.parties} />
          <CategoryAnalysisCard
            title={t.analysis}
            description={t.analysisDetail}
            categories={data.categories}
            totals={totalsByCategory(outlays)}
            storageKey="obligation-category-tree"
          />
        </Stack>
      </PageColumns>
    </>
  );
}
