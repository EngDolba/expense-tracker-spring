import { Amount } from "@/components/finance/amount";
import { CsvExportLink } from "@/components/finance/register-cells";
import { Card, CardHeader } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { DateCell, StackedCell, Table, TableCell, TableHeaderCell, TableRow } from "@/components/ui/table";
import { useCopy } from "@/lib/i18n";
import { accountEventImpact } from "@/lib/ledger";
import type { Account, AccountEvent } from "@/lib/types/finance";
import { accountsCopy } from "@/pages/accounts/copy";

/** Every account's movements, newest first. */
export function MovementHistory({ events }: { events: Array<AccountEvent & { account: Account }> }) {
  const t = useCopy(accountsCopy);
  return (
    <Card>
      <CardHeader
        title={t.history}
        description={t.historyDetail}
        actions={<CsvExportLink href="/api/exports/accounts" />}
      />
      {events.length ? (
        <Table>
          <thead>
            <TableRow>
              <TableHeaderCell>{t.date}</TableHeaderCell>
              <TableHeaderCell>{t.account}</TableHeaderCell>
              <TableHeaderCell>{t.type}</TableHeaderCell>
              <TableHeaderCell>{t.note}</TableHeaderCell>
              <TableHeaderCell numeric>{t.amount}</TableHeaderCell>
            </TableRow>
          </thead>
          <tbody>
            {events.map((event) => {
              const negative = accountEventImpact(event) < 0;
              return (
                <TableRow key={event.id}>
                  <DateCell>{event.date}</DateCell>
                  <StackedCell title={event.account.name} detail={event.account.currency} mono />
                  <TableCell>{t.eventTypes[event.type]}</TableCell>
                  <TableCell>{event.note || "—"}</TableCell>
                  <TableCell numeric>
                    <Amount
                      value={event.amount}
                      tone={negative ? "loss" : "gain"}
                      sign={negative ? "−" : "+"}
                      currency={event.account.currency}
                    />
                  </TableCell>
                </TableRow>
              );
            })}
          </tbody>
        </Table>
      ) : (
        <EmptyState>{t.noData}</EmptyState>
      )}
    </Card>
  );
}
