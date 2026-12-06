import type { ComponentProps } from "react";
import { toneFill, type Tone } from "@/components/ui/tone";
import { cn } from "@/lib/utils";

export function Badge({
  tone = "neutral",
  className,
  ...props
}: ComponentProps<"span"> & { tone?: Tone }) {
  return (
    <span
      className={cn(
        "inline-flex min-h-[22px] items-center gap-1 whitespace-nowrap rounded-full border-2 border-border px-2 py-0.5",
        "font-mono text-[10.5px] font-semibold leading-none caps [&_svg]:shrink-0",
        toneFill[tone],
        className,
      )}
      {...props}
    />
  );
}
