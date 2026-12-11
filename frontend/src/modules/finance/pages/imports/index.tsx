import { ArrowRight, FileSpreadsheet, ShieldCheck } from "lucide-react";
import { Link } from "react-router";
import { DatabaseNotice, PageLoading } from "@/components/layout/page-states";
import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { IconTile } from "@/components/ui/icon-tile";
import { PageColumns, Stack } from "@/components/ui/layout";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { Metric } from "@/components/ui/stat-card";
import { SubmitButton } from "@/components/ui/submit-button";
import { useCopy } from "@/lib/i18n";
import { useTitle } from "@/lib/use-title";
import { uploadWorkbookAction } from "@/modules/finance/actions";
import { FileDrop } from "@/modules/finance/components/file-drop";
import { importsCopy } from "@/modules/finance/pages/imports/copy";
import { financePaths } from "@/modules/finance/paths";
import { useImportBatches } from "@/modules/finance/queries";

export default function ImportsPage() {
  useTitle("Import");
  const t = useCopy(importsCopy);
  const { data: batches, loading, unavailable } = useImportBatches();
  if (loading) return <PageLoading />;
  const count = (status: string) => batches.filter((batch) => batch.status === status).length;

  return (
    <>
      <PageHeader eyebrow="XLDR · XLSX · XLSM" title={t.imports} description={t.description} />
      {unavailable ? <DatabaseNotice /> : null}

      <PageColumns>
        <Stack>
          <form action={uploadWorkbookAction} className="grid grid-cols-1 gap-5">
            <FileDrop
              name="workbook"
              accept=".xlsx,.xlsm"
              required
              label={t.fileLabel}
              title={t.dropTitle}
              hint={t.dropHint}
            />
            <div className="flex flex-wrap items-center gap-4">
              <SubmitButton variant="inverse" size="lg" pendingText={t.reading}>
                <FileSpreadsheet size={18} />
                {t.parse}
              </SubmitButton>
              <p className="flex items-center gap-2 font-mono text-[11px] font-semibold caps text-ink-soft">
                <span aria-hidden="true" className="size-2.5 rounded-full border-2 border-border bg-mint" />
                {t.previewFirst}
              </p>
            </div>
          </form>

          <Notice kind="success" icon={<ShieldCheck />}>
            {t.stagedFirst}
          </Notice>

          <Card aria-label={t.workflow}>
            <div className="grid gap-5 sm:grid-cols-3">
              <Metric label={t.stage("01")} value={t.upload} detail={t.workbookIntake} tone="sky" />
              <Metric label={t.stage("02")} value={String(count("STAGED"))} detail={t.awaitingReview} tone="yellow" />
              <Metric label={t.stage("03")} value={String(count("COMMITTED"))} detail={t.committedBatches} tone="mint" />
            </div>
          </Card>
        </Stack>

        <Card>
          <CardHeader title={t.history} description={t.historyDetail} />
          {batches.length ? (
            <ul className="grid grid-cols-1 gap-3">
              {batches.map((batch) => {
                const tone = batch.status === "COMMITTED" ? "mint" : "yellow";
                return (
                  <li key={batch.id}>
                    <Link
                      to={financePaths.importDetail(batch.id)}
                      className="pressable flex items-center gap-3 rounded-md border-2 border-border bg-surface p-3"
                    >
                      <IconTile tone={tone} size="sm">
                        <FileSpreadsheet />
                      </IconTile>
                      <div className="min-w-0 flex-1">
                        <strong className="block truncate font-semibold">{batch.fileName}</strong>
                        <span className="font-mono text-[11px] text-ink-soft">{t.rows(batch.totalRows)}</span>
                      </div>
                      <Badge tone={tone}>{t.status[batch.status]}</Badge>
                      <ArrowRight size={16} className="shrink-0" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          ) : (
            <EmptyState>{t.noData}</EmptyState>
          )}
        </Card>
      </PageColumns>
    </>
  );
}
