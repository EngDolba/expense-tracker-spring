import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

/** Shared by every text-like control, including the custom select trigger. */
export const controlStyles = cn(
  "w-full min-w-0 rounded-md border-2 border-border bg-surface px-3 text-[13.5px] text-ink",
  "placeholder:text-ink-faint transition-shadow duration-150",
  "focus:shadow-hard focus-visible:outline-none data-[state=open]:shadow-hard",
  "disabled:cursor-not-allowed disabled:opacity-50",
);

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input className={cn(controlStyles, "h-10", className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea className={cn(controlStyles, "min-h-20 resize-y py-2.5", className)} {...props} />;
}

/** A native <select>, which is right for short fixed lists and works on every phone. */
export function NativeSelect({ className, children, ...props }: ComponentProps<"select">) {
  return (
    <span className="relative block">
      <select className={cn(controlStyles, "h-10 appearance-none pr-9", className)} {...props}>
        {children}
      </select>
      <ChevronDown
        aria-hidden="true"
        size={16}
        className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-ink-soft"
      />
    </span>
  );
}

export function Checkbox({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
  return <input type="checkbox" className={cn("size-4 shrink-0 accent-ink", className)} {...props} />;
}
