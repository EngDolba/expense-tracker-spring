import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function EmptyState({ className, children }: { className?: string; children: ReactNode }) {
  return (
    <div
      className={cn(
        "grid min-h-36 place-items-center rounded-lg border-2 border-dashed border-ink-faint p-6 text-center text-[13px] text-ink-soft",
        className,
      )}
    >
      {children}
    </div>
  );
}
