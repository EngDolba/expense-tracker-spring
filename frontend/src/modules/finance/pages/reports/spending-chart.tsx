import { ArrowLeft } from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, LabelList, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Disclosure } from "@/components/ui/disclosure";
import { EmptyState } from "@/components/ui/empty-state";
import { Table, TableCell, TableHeaderCell, TableRow } from "@/components/ui/table";
import { columnLabelSize, useChartStyle } from "@/lib/chart-style";
import { useCopy } from "@/lib/i18n";
import {
  useFormatAmount,
  useFormatCompact,
  useFormatDay,
  useFormatMoney,
  useFormatMonth,
} from "@/modules/finance/lib/format";
import { spendingByDay, spendingByMonth, type DateRange } from "@/modules/finance/lib/report";
import { reportsCopy } from "@/modules/finance/pages/reports/copy";
import type { ExpenseEntry } from "@/modules/finance/types";

const CROWDED_AFTER = 12;
/** Columns fill their slot but for a thin gap; the cap only keeps one or two months from turning into slabs. */
const COLUMN_GAP = "12%";
const MAX_COLUMN_PX = 120;

/**
 * Spending per month as columns, with the monthly budget as a reference line;
 * a month's column (or its table row) opens that month's days.
 */
export function SpendingChart({
  expenses,
  range,
  monthlyBudget,
}: {
  expenses: ExpenseEntry[];
  range: DateRange;
  /** The budget that matches the filter, if there is one. */
  monthlyBudget: number | null;
}) {
  const t = useCopy(reportsCopy);
  const formatMoney = useFormatMoney();
  const formatCompact = useFormatCompact();
  const formatMonth = useFormatMonth();
  const formatDay = useFormatDay();
  const formatAmount = useFormatAmount();
  const { color, axis, grid, tooltip } = useChartStyle();
  const [month, setMonth] = useState<string | null>(null);

  const data = month ? spendingByDay(expenses, month) : spendingByMonth(expenses, range);
  const label = (key: string) => (month ? String(Number(key.slice(8))) : formatMonth(key));
  const budgetLine = month ? null : monthlyBudget;
  // Past a dozen columns there is no room for flat labels: they stand upright, in whole numbers.
  const crowded = data.length > CROWDED_AFTER;

  return (
    <Card>
      <CardHeader
        title={month ? t.daily(formatMonth(month)) : t.spending}
        description={month ? t.dailyDetail : t.spendingDetail}
        actions={
          month ? (
            <Button variant="secondary" size="sm" onClick={() => setMonth(null)}>
              <ArrowLeft size={14} />
              {t.allMonths}
            </Button>
          ) : null
        }
      />
      {data.length ? (
        <>
          <div className="h-[300px] w-full [&_[tabindex='-1']]:outline-none">
            <ResponsiveContainer>
              <BarChart
                data={data}
                barCategoryGap={COLUMN_GAP}
                margin={{ top: crowded ? 44 : 30, right: 8, left: -8, bottom: 0 }}
              >
                <CartesianGrid {...grid} />
                <XAxis dataKey="key" tickFormatter={label} {...axis} minTickGap={8} />
                <YAxis tickFormatter={formatCompact} {...axis} width={48} />
                <Tooltip
                  {...tooltip}
                  labelFormatter={(key) => (month ? formatDay(String(key)) : formatMonth(String(key)))}
                  formatter={(value) => [formatMoney(Number(value)), t.expense]}
                />
                <Bar
                  dataKey="amount"
                  fill={color["chart-2"]}
                  radius={[4, 4, 0, 0]}
                  maxBarSize={MAX_COLUMN_PX}
                  cursor={month ? undefined : "pointer"}
                  onClick={(item: { payload?: { key: string } }) => {
                    if (!month && item.payload) setMonth(item.payload.key);
                  }}
                >
                  <LabelList
                    dataKey="amount"
                    content={({ x, y, width, value }) => {
                      const amount = Number(value);
                      if (!amount) return null;
                      const text = formatAmount(amount, crowded);
                      const centre = Number(x) + Number(width) / 2;
                      const top = Number(y) - 6;
                      return (
                        <text
                          x={centre}
                          y={top}
                          fill={color.ink}
                          fontSize={columnLabelSize(Number(width), text.length, crowded)}
                          fontWeight={600}
                          textAnchor={crowded ? "start" : "middle"}
                          dominantBaseline={crowded ? "central" : "auto"}
                          transform={crowded ? `rotate(-90 ${centre} ${top})` : undefined}
                        >
                          {text}
                        </text>
                      );
                    }}
                  />
                </Bar>
                {budgetLine ? (
                  <ReferenceLine
                    y={budgetLine}
                    stroke={color["ink-soft"]}
                    strokeWidth={1.5}
                    strokeDasharray="6 4"
                    ifOverflow="extendDomain"
                    label={{
                      value: `${t.budget} ${formatCompact(budgetLine)}`,
                      position: "insideTopRight",
                      fill: color["ink-soft"],
                      fontSize: 11,
                    }}
                  />
                ) : null}
              </BarChart>
            </ResponsiveContainer>
          </div>
          <Disclosure variant="inline" title={t.table} className="mt-3">
            <Table>
              <thead>
                <TableRow>
                  <TableHeaderCell>{month ? t.day : t.month}</TableHeaderCell>
                  <TableHeaderCell numeric>{t.amount}</TableHeaderCell>
                </TableRow>
              </thead>
              <tbody>
                {data.map((row) => (
                  <TableRow key={row.key}>
                    <TableCell>
                      {month ? (
                        formatDay(row.key)
                      ) : (
                        <button
                          type="button"
                          className="font-semibold underline decoration-2 underline-offset-4 hover:decoration-yellow"
                          onClick={() => setMonth(row.key)}
                        >
                          {formatMonth(row.key)}
                        </button>
                      )}
                    </TableCell>
                    <TableCell numeric>{formatMoney(row.amount)}</TableCell>
                  </TableRow>
                ))}
              </tbody>
            </Table>
          </Disclosure>
        </>
      ) : (
        <EmptyState className="h-[300px]">{t.noData}</EmptyState>
      )}
    </Card>
  );
}
