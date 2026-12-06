import { ChevronRight, Plus } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type DisclosureProps = Omit<ComponentProps<"details">, "title"> & {
  title: ReactNode;
  icon?: ReactNode;
  /** `card` is a bordered box; `inline` is a quiet text toggle inside a list. */
  variant?: "card" | "inline";
};

/**
 * Native <details>: it keeps its open state across re-renders, works without
 * script and is announced correctly by screen readers.
 */
export function Disclosure({
  title,
  icon,
  variant = "card",
  className,
  children,
  ...props
}: DisclosureProps) {
  if (variant === "inline") {
    return (
      <details className={cn("group/disclosure", className)} {...props}>
        <summary className="inline-flex list-none items-center gap-1.5 text-[12.5px] font-semibold text-ink underline decoration-2 underline-offset-4 hover:decoration-yellow [&::-webkit-details-marker]:hidden">
          <ChevronRight size={14} className="transition-transform group-open/disclosure:rotate-90" />
          {icon}
          {title}
        </summary>
        <div className="pt-3">{children}</div>
      </details>
    );
  }

  return (
    <details
      className={cn("group/disclosure rounded-lg border-2 border-border bg-surface shadow-hard-sm", className)}
      {...props}
    >
      <summary className="flex list-none items-center gap-3 px-4 py-3 text-[13.5px] font-bold [&::-webkit-details-marker]:hidden">
        {icon ? (
          <span className="grid size-7 shrink-0 place-items-center rounded-sm border-2 border-border bg-yellow text-on-accent [&_svg]:size-3.5">
            {icon}
          </span>
        ) : null}
        <span className="min-w-0 flex-1">{title}</span>
        <Plus size={16} className="shrink-0 transition-transform group-open/disclosure:rotate-45" />
      </summary>
      <div className="border-t-2 border-border p-4">{children}</div>
    </details>
  );
}
