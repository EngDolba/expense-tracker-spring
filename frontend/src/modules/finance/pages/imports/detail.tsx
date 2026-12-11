import { ArrowLeft, CheckCircle2, FileWarning } from "lucide-react";
import { Link, useParams, useSearchParams } from "react-router";
import { DatabaseNotice, NotFoundPage, PageLoading } from "@/components/layout/page-states";
import { Badge } from "@/components/ui/badge";
import { buttonStyles } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Notice } from "@/components/ui/notice";
import { PageHeader } from "@/components/ui/page-header";
import { StatCard, StatGrid } from "@/components/ui/stat-card";
import { SubmitButton } from "@/components/ui/submit-button";
import { DateCell, Table, TableCell, TableHeaderCell, TableRow } from "@/components/ui/table";
import { useCopy } from "@/lib/i18n";
import { useTitle } from "@/lib/use-title";
import { commitImportAction } from "@/modules/finance/actions";
import { useFormatMoney } from "@/modules/finance/lib/format";
import { importsCopy } from "@/modules/finance/pages/imports/copy";
import { financePaths } from "@/modules/finance/paths";
import { useImportDetail } from "@/modules/finance/queries";

/** At most this many rows are drawn; the commit still covers every row. */
const PREVIEW_ROWS = 500;

export default function ImportDetailPage() {
  useTitle("Import preview");
  const t = useCopy(importsCopy);
  const formatMoney = useFormatMoney();
  const { id = "" } = useParams();
  const [searchParams] = useSearchParams();
  const { data: detail, loading, notFound } = useImportDetail(id);
  if (loading) return <PageLoading />;
  if (!detail) return notFound ? <NotFoundPage /> : <DatabaseNotice />;

  const { batch, rows } = detail;
  const signedTotal = rows.reduce(
    (sum, row) => sum + (row.normalized.type === "EXPENSE" ? -row.normalized.amount : row.normalized.amount),
    0,
  );

  return (
    <>
      <PageHeader
        eyebrow={t.status[batch.status]}
        title={batch.fileName}
        description={`${batch.sourceSheet ?? "—"} · SHA-256 ${batch.fileHash.slice(0, 12)}…`}
        actions={
          <Link className={buttonStyles({ variant: "secondary" })} to={financePaths.imports}>
            <ArrowLeft size={16} />
            {t.back}
          </Link>
        }
      />
      {searchParams.has("duplicate") ? (
        <Notice kind="warning" className="mb-6">
          {t.duplicate}
        </Notice>
      ) : null}
      {searchParams.has("committed") || batch.status === "COMMITTED" ? (
        <Notice kind="success" className="mb-6">
          {t.committed}
        </Notice>
      ) : null}

      <StatGrid>
        <StatCard label={t.totalRows} value={String(batch.totalRows)} tone="sky" />
        <StatCard label={t.expenseRows} value={String(batch.expenseRows)} detail={t.expenseRowsDetail} tone="coral" />
        <StatCard label={t.income} value={String(batch.incomeRows)} detail={t.incomeRowsDetail} tone="mint" />
        <StatCard
          label={t.errorRows}
          value={String(batch.errorRows)}
          detail={t.mappings(batch.mappingCount)}
          tone={batch.errorRows ? "coral" : "mint"}
        />
      </StatGrid>

      <Card>
        <CardHeader
          title={t.preview}
          description={`${t.signedTotal}: ${formatMoney(signedTotal)}`}
          actions={
            batch.status === "STAGED" && batch.errorRows === 0 ? (
              <form action={commitImportAction}>
                <input type="hidden" name="id" value={batch.id} />
                <SubmitButton>
                  <CheckCircle2 size={17} />
                  {t.commit(batch.totalRows)}
                </SubmitButton>
              </form>
            ) : null
          }
        />
        {batch.errorRows ? (
          <Notice kind="error" icon={<FileWarning />} className="mb-5">
            {t.blocked}
          </Notice>
        ) : null}
        <Table>
          <thead>
            <TableRow>
              <TableHeaderCell>#</TableHeaderCell>
              <TableHeaderCell>{t.date}</TableHeaderCell>
              <TableHeaderCell>{t.type}</TableHeaderCell>
              <TableHeaderCell>{t.category}</TableHeaderCell>
              <TableHeaderCell>{t.recipient}</TableHeaderCell>
              <TableHeaderCell>{t.note}</TableHeaderCell>
              <TableHeaderCell numeric>{t.amount}</TableHeaderCell>
              <TableHeaderCell>{t.statusColumn}</TableHeaderCell>
            </TableRow>
          </thead>
          <tbody>
            {rows.slice(0, PREVIEW_ROWS).map((row) => {
              const isExpense = row.normalized.type === "EXPENSE";
              return (
                <TableRow key={row.id}>
                  <TableCell className="font-mono text-[12px] text-ink-soft">{row.rowNumber}</TableCell>
                  <DateCell>{row.normalized.date || "—"}</DateCell>
                  <TableCell>
                    <Badge tone={isExpense ? "coral" : "mint"}>{isExpense ? t.expense : t.income}</Badge>
                  </TableCell>
                  <TableCell>{row.normalized.categoryPath.join(" → ") || "—"}</TableCell>
                  <TableCell>{row.normalized.recipient || "—"}</TableCell>
                  <TableCell>{row.normalized.note || "—"}</TableCell>
                  <TableCell numeric>{formatMoney(row.normalized.amount)}</TableCell>
                  <TableCell>
                    {row.errors.length ? (
                      <Badge tone="coral" title={row.errors.join(" ")}>
                        {t.errorCount(row.errors.length)}
                      </Badge>
                    ) : (
                      <Badge tone="mint">OK</Badge>
                    )}
                  </TableCell>
                </TableRow>
              );
            })}
          </tbody>
        </Table>
      </Card>
    </>
  );
}
