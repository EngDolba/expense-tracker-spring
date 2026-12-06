import { Link2 } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** The A / B letter of an exercise inside a superset. */
export function SupersetLetter({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <b
      className={cn(
        "inline-grid h-5 min-w-5 shrink-0 place-items-center rounded-xs border-[1.5px] border-border bg-violet px-1",
        "font-mono text-[10.5px] font-bold leading-none text-on-accent",
        className,
      )}
    >
      {children}
    </b>
  );
}

/** The small "Superset" caption at the top of a superset frame. */
export function SupersetCaption({ children }: { children: ReactNode }) {
  return (
    <span className="flex items-center gap-1.5 font-mono text-[10.5px] font-bold caps text-ink">
      <Link2 size={12} />
      {children}
    </span>
  );
}
