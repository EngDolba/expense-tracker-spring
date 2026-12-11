import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { DateCell, Table, TableCell, TableHeaderCell, TableRow } from "@/components/ui/table";
import { useCopy } from "@/lib/i18n";
import { deleteExpenseAction } from "@/modules/finance/actions";
import { Amount } from "@/modules/finance/components/amount";
import { ActionsHeaderCell, DeleteCell } from "@/modules/finance/components/register-cells";
import { financeCopy } from "@/modules/finance/copy";
import type { ExpenseEntry } from "@/modules/finance/types";

export function EntryRegister({ entries }: { entries: ExpenseEntry[] }) {
  const t = useCopy(financeCopy);
  if (!entries.length) return <EmptyState>{t.noData}</EmptyState>;

  return (
    <Table>
      <thead>
        <TableRow>
          <TableHeaderCell>{t.date}</TableHeaderCell>
          <TableHeaderCell>{t.type}</TableHeaderCell>
          <TableHeaderCell>{t.category}</TableHeaderCell>
          <TableHeaderCell>{t.recipient}</TableHeaderCell>
          <TableHeaderCell>{t.note}</TableHeaderCell>
          <TableHeaderCell numeric>{t.amount}</TableHeaderCell>
          <ActionsHeaderCell />
        </TableRow>
      </thead>
      <tbody>
        {entries.map((entry) => {
          const isExpense = entry.type === "EXPENSE";
          return (
            <TableRow key={entry.id}>
              <DateCell>{entry.date}</DateCell>
              <TableCell>
                <Badge tone={isExpense ? "coral" : "mint"}>{isExpense ? t.expense : t.income}</Badge>
              </TableCell>
              <TableCell>{entry.category?.name ?? "—"}</TableCell>
              <TableCell>{entry.recipient || "—"}</TableCell>
              <TableCell>
                <span>{entry.note || "—"}</span>
                {entry.tags.length ? (
                  <div className="mt-1.5 flex flex-wrap gap-1">
                    {entry.tags.map((tag) => (
                      <Badge key={tag}>{tag}</Badge>
                    ))}
                  </div>
                ) : null}
              </TableCell>
              <TableCell numeric>
                <Amount value={entry.amount} tone={isExpense ? "loss" : "gain"} sign={isExpense ? "−" : "+"} />
              </TableCell>
              <DeleteCell action={deleteExpenseAction} id={entry.id} />
            </TableRow>
          );
        })}
      </tbody>
    </Table>
  );
}
