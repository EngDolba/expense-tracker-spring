import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export function Kbd({ className, ...props }: ComponentProps<"kbd">) {
  return (
    <kbd
      className={cn(
        "inline-grid h-5 min-w-5 place-items-center rounded-xs border-[1.5px] border-border bg-surface px-1",
        "font-mono text-[10px] font-semibold leading-none text-ink shadow-[1px_1px_0_0_var(--shadow)]",
        className,
      )}
      {...props}
    />
  );
}
