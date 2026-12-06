import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

const selectedTones = { yellow: "bg-yellow text-on-accent", coral: "bg-coral text-on-accent" } as const;

/** One option of a pick-one row of buttons; the chosen one is filled with `tone`. */
export function ChoiceChip({
  selected,
  tone = "yellow",
  className,
  ...props
}: Omit<ComponentProps<"button">, "type"> & { selected: boolean; tone?: keyof typeof selectedTones }) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={cn(
        "pressable inline-flex h-10 items-center gap-2 rounded-md border-2 border-border px-4 text-[13px] font-semibold",
        selected ? selectedTones[tone] : "bg-surface text-ink",
        className,
      )}
      {...props}
    />
  );
}
