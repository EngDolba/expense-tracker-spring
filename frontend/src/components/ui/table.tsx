import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

/**
 * A table that scrolls sideways inside its card instead of widening the page.
 * `relative` makes the scroller the containing block of absolutely positioned
 * cells' content (sr-only labels), which would otherwise widen the page.
 */
export function Table({ className, ...props }: ComponentProps<"table">) {
  return (
    <div className="relative -mx-1 overflow-x-auto px-1">
      <table className={cn("w-full border-collapse text-[13px]", className)} {...props} />
    </div>
  );
}

export function TableRow({ className, ...props }: ComponentProps<"tr">) {
  return <tr className={cn("transition-colors [tbody_&]:hover:bg-yellow-soft", className)} {...props} />;
}

type CellProps = { numeric?: boolean };

export function TableHeaderCell({ numeric, className, ...props }: ComponentProps<"th"> & CellProps) {
  return (
    <th
      className={cn(
        "whitespace-nowrap border-b-2 border-border px-3 py-2.5 text-left align-bottom",
        "font-mono text-[10.5px] font-semibold caps text-ink-soft",
        numeric && "text-right",
        className,
      )}
      {...props}
    />
  );
}

export function TableCell({ numeric, className, ...props }: ComponentProps<"td"> & CellProps) {
  return (
    <td
      className={cn(
        "border-b border-line px-3 py-3 align-top",
        numeric && "whitespace-nowrap text-right font-mono tabular-nums",
        className,
      )}
      {...props}
    />
  );
}

/** A date or similar code-like value, kept on one line. */
export function DateCell({ className, ...props }: ComponentProps<"td">) {
  return <TableCell className={cn("whitespace-nowrap font-mono text-[12px]", className)} {...props} />;
}

/** A bold first line with a quieter second line, such as a party over its case. */
export function StackedCell({ title, detail, mono = false }: { title: ReactNode; detail: ReactNode; mono?: boolean }) {
  return (
    <TableCell>
      <strong className="font-semibold">{title}</strong>
      <p className={cn("text-ink-soft", mono ? "font-mono text-[11px]" : "text-xs")}>{detail}</p>
    </TableCell>
  );
}
