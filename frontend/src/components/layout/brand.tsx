import { cn } from "@/lib/utils";

/** Three ledger bars in the register colours: spending, income, accounts. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "grid size-9 shrink-0 grid-rows-3 gap-[3px] rounded-md border-2 border-border bg-surface p-[5px] shadow-hard-sm",
        className,
      )}
    >
      <span className="rounded-[2px] border-[1.5px] border-border bg-coral" />
      <span className="mr-1.5 rounded-[2px] border-[1.5px] border-border bg-mint" />
      <span className="mr-3 rounded-[2px] border-[1.5px] border-border bg-sky" />
    </span>
  );
}
