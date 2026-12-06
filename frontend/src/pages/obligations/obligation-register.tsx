import { Amount } from "@/components/finance/amount";
import { ActionsHeaderCell, DeleteCell } from "@/components/finance/register-cells";
import { EmptyState } from "@/components/ui/empty-state";
import { DateCell, StackedCell, Table, TableCell, TableHeaderCell, TableRow } from "@/components/ui/table";
import { deleteObligationEntryAction } from "@/lib/actions/finance";
import { useCopy } from "@/lib/i18n";
import type { ObligationEntry } from "@/lib/types/finance";
import { obligationsCopy } from "@/pages/obligations/copy";

export function ObligationRegister({ entries }: { entries: ObligationEntry[] }) {
  const t = useCopy(obligationsCopy);
  if (!entries.length) return <EmptyState>{t.noData}</EmptyState>;

  return (
    <Table>
      <thead>
        <TableRow>
          <TableHeaderCell>{t.date}</TableHeaderCell>
          <TableHeaderCell>{t.partyCase}</TableHeaderCell>
          <TableHeaderCell>{t.category}</TableHeaderCell>
          <TableHeaderCell>{t.note}</TableHeaderCell>
          <TableHeaderCell numeric>{t.amount}</TableHeaderCell>
          <ActionsHeaderCell />
        </TableRow>
      </thead>
      <tbody>
        {entries.map((entry) => {
          const isOutlay = entry.type === "OUTLAY";
          return (
            <TableRow key={entry.id}>
              <DateCell>{entry.date}</DateCell>
              <StackedCell title={entry.party.name} detail={entry.case?.name ?? "—"} />
              <TableCell>{entry.category?.name ?? "—"}</TableCell>
              <TableCell>{entry.note || "—"}</TableCell>
              <TableCell numeric>
                {/* An outlay adds to what you are owed, but it is money out of pocket. */}
                <Amount value={entry.amount} tone={isOutlay ? "loss" : "gain"} sign={isOutlay ? "+" : "−"} />
              </TableCell>
              <DeleteCell action={deleteObligationEntryAction} id={entry.id} />
            </TableRow>
          );
        })}
      </tbody>
    </Table>
  );
}
