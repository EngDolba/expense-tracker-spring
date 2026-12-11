import { cn } from "@/lib/utils";
import { useFormatMoney } from "@/modules/finance/lib/format";

/**
 * A sum of money coloured by what it means for you: `gain` in mint, `loss` in
 * coral. With `sign` the absolute value is shown after that sign; without it
 * the value is shown as it is. Meaning and sign are separate on purpose: an
 * obligation outlay adds to what you are owed (+) but is still money you are
 * out of pocket.
 */
export function Amount({
  value,
  tone,
  sign,
  currency = "GEL",
}: {
  value: number;
  tone: "gain" | "loss";
  sign?: "+" | "−";
  currency?: string;
}) {
  const formatMoney = useFormatMoney();
  return (
    <strong className={cn("font-mono font-semibold tabular-nums", tone === "gain" ? "text-mint-ink" : "text-coral-ink")}>
      {sign}
      {formatMoney(sign ? Math.abs(value) : value, currency)}
    </strong>
  );
}
