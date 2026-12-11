import { Bar, CartesianGrid, ComposedChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { EmptyState } from "@/components/ui/empty-state";
import { useChartStyle } from "@/lib/chart-style";
import { useCopy } from "@/lib/i18n";
import { useCssVariables } from "@/lib/theme";
import { financeCopy } from "@/modules/finance/copy";

const FILLS = ["coral", "mint", "border", "line"] as const;

/** Monthly expenses (coral) against income (mint) as outlined bars. */
export function TrendChart({ data }: { data: Array<{ month: string; expenses: number; income: number }> }) {
  const t = useCopy(financeCopy);
  const { axis, tooltip } = useChartStyle();
  // The outlined pastel bars are this chart's own look.
  const color = useCssVariables(FILLS);

  if (!data.length) {
    return <EmptyState className="h-[280px]">{t.noData}</EmptyState>;
  }

  return (
    <div className="h-[280px] w-full">
      <ResponsiveContainer>
        <ComposedChart data={data} margin={{ top: 10, right: 8, left: -12, bottom: 0 }} barGap={3}>
          <CartesianGrid stroke={color.line} strokeDasharray="3 4" vertical={false} />
          <XAxis dataKey="month" {...axis} />
          <YAxis {...axis} />
          <Tooltip {...tooltip} />
          <Bar dataKey="expenses" fill={color.coral} stroke={color.border} strokeWidth={2} maxBarSize={22} />
          <Bar dataKey="income" fill={color.mint} stroke={color.border} strokeWidth={2} maxBarSize={22} />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );
}
