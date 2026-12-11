import { EmptyState } from "@/components/ui/empty-state";
import { DateCell, StackedCell, Table, TableCell, TableHeaderCell, TableRow } from "@/components/ui/table";
import { useCopy } from "@/lib/i18n";
import { deleteObligationEntryAction } from "@/modules/finance/actions";
import { Amount } from "@/modules/finance/components/amount";
import { ActionsHeaderCell, DeleteCell } from "@/modules/finance/components/register-cells";
import { obligationsCopy } from "@/modules/finance/pages/obligations/copy";
import type { ObligationEntry } from "@/modules/finance/types";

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
