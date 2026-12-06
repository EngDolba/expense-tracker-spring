import { Trash2 } from "lucide-react";
import { buttonStyles } from "@/components/ui/button";
import { RowAction } from "@/components/ui/row-action";
import { TableCell, TableHeaderCell } from "@/components/ui/table";
import { sharedCopy, useCopy } from "@/lib/i18n";

/** The header over a register's row actions; screen readers only. */
export function ActionsHeaderCell() {
  const t = useCopy(sharedCopy);
  return (
    <TableHeaderCell>
      <span className="sr-only">{t.actions}</span>
    </TableHeaderCell>
  );
}

/** Deletes the row's record. */
export function DeleteCell({ action, id }: { action: (formData: FormData) => Promise<void>; id: string }) {
  const t = useCopy(sharedCopy);
  return (
    <TableCell className="py-2">
      <RowAction action={action} id={id} label={t.delete}>
        <Trash2 size={15} />
      </RowAction>
    </TableCell>
  );
}

/** Downloads a ledger as CSV from the API. */
export function CsvExportLink({ href }: { href: string }) {
  return (
    <a className={buttonStyles({ variant: "secondary", size: "sm" })} href={href}>
      CSV
    </a>
  );
}
