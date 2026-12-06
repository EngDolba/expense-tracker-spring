import { Bar, CartesianGrid, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EmptyState } from "@/components/ui/empty-state";
import { sharedCopy, useCopy } from "@/lib/i18n";
import { useCssVariables } from "@/lib/theme";

const TOKENS = ["coral", "mint", "border", "line", "ink-soft", "surface", "yellow-soft"] as const;

/** Monthly expenses (coral) against income (mint) as outlined bars. */
export function TrendChart({ data }: { data: Array<{ month: string; expenses: number; income: number }> }) {
  const t = useCopy(sharedCopy);
  // Recharts writes colours into SVG attributes, which cannot read var().
  const color = useCssVariables(TOKENS);

  if (!data.length) {
    return <EmptyState className="h-[280px]">{t.noData}</EmptyState>;
  }

  const axis = { tickLine: false, axisLine: false, fontSize: 11, tick: { fill: color["ink-soft"] } };

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer>
        <ComposedChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }} barGap={3}>
          <CartesianGrid stroke={color.line} strokeDasharray="3 4" vertical={false} />
          <XAxis dataKey="month" {...axis} />
          <YAxis {...axis} />
          <Tooltip
            cursor={{ fill: color["yellow-soft"] }}
            contentStyle={{
              background: color.surface,
              border: `2px solid ${color.border}`,
              borderRadius: 6,
              boxShadow: `3px 3px 0 0 ${color.border}`,
            }}
            labelStyle={{ color: color["ink-soft"], fontSize: 11, fontFamily: "var(--font-mono)" }}
            itemStyle={{ fontSize: 12, fontWeight: 600 }}
          />
          <Bar dataKey="expenses" fill={color.coral} stroke={color.border} strokeWidth={2} maxBarSize={22} />
          <Bar dataKey="income" fill={color.mint} stroke={color.border} strokeWidth={2} maxBarSize={22} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
