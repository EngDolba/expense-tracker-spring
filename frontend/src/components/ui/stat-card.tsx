import type { ReactNode } from "react";
import { FieldLabel } from "@/components/ui/field";
import { toneFill, type Tone } from "@/components/ui/tone";
import { cn } from "@/lib/utils";

/** Four headline numbers across, two on a phone. */
export function StatGrid({ className, children }: { className?: string; children: ReactNode }) {
  return <section className={cn("mb-8 grid grid-cols-2 gap-4 xl:grid-cols-4", className)}>{children}</section>;
}

export function StatCard({
  label,
  value,
  detail,
  tone = "yellow",
}: {
  label: string;
  value: string;
  detail?: string;
  tone?: Tone;
}) {
  return (
    <article className="@container flex min-h-[136px] min-w-0 animate-rise flex-col rounded-lg border-2 border-border bg-surface p-4 shadow-hard">
      <div className="flex items-start justify-between gap-3">
        <FieldLabel className="leading-normal">{label}</FieldLabel>
        <span aria-hidden="true" className={cn("size-3.5 shrink-0 rounded-xs border-2 border-border", toneFill[tone])} />
      </div>
      {/* Sized to the card, so a six-figure amount still fits two cards to a phone row. */}
      <strong
        title={value}
        className="mt-3 block truncate text-[clamp(1rem,13.5cqi,1.85rem)] font-extrabold leading-none tracking-[-0.03em] tabular-nums"
      >
        {value}
      </strong>
      {detail ? (
        <span
          className={cn(
            // max-w-full: a self-start item is as wide as its text, so truncate needs a limit.
            "mt-auto max-w-full self-start truncate rounded-full border-2 border-border px-2 py-0.5 font-mono text-[10.5px] font-semibold",
            toneFill[tone],
          )}
        >
          {detail}
        </span>
      ) : null}
    </article>
  );
}

/** A small labelled figure for inside a card. */
export function Metric({
  label,
  value,
  detail,
  tone = "yellow",
}: {
  label: string;
  value: string;
  detail?: string;
  tone?: Tone;
}) {
  return (
    <div className="flex min-w-0 items-start gap-3">
      <span aria-hidden="true" className={cn("mt-0.5 h-10 w-1.5 shrink-0 rounded-full border-2 border-border", toneFill[tone])} />
      <div className="min-w-0">
        <FieldLabel className="block leading-normal">{label}</FieldLabel>
        <strong className="mt-1 block text-lg font-extrabold leading-tight tabular-nums">{value}</strong>
        {detail ? <p className="truncate text-xs text-ink-soft">{detail}</p> : null}
      </div>
    </div>
  );
}
