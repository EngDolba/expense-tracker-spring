import { useState } from "react";
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Card, CardHeader } from "@/components/ui/card";
import { ChoiceChip } from "@/components/ui/choice-chip";
import { Disclosure } from "@/components/ui/disclosure";
import { DateCell, Table, TableCell, TableHeaderCell, TableRow } from "@/components/ui/table";
import { useChartStyle } from "@/lib/chart-style";
import { chartSeries, inKg, metricLabels, metricsFor, type ChartRow, type Metric } from "@/modules/fitness/lib/progress";
import { effortLabel, formatTarget } from "@/modules/fitness/lib/targets";
import type { ExerciseProgress } from "@/modules/fitness/types";
import { workoutCount } from "@/modules/fitness/pages/parts/progress-list";

const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short" });
const longDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric" });

const formatValue = (value: number | null, metric: Metric) =>
  value === null ? "—" : `${value.toLocaleString("en-GB")}${inKg(metric) ? " kg" : " reps"}`;

/** One exercise over time: a line per variation for the chosen metric, and every workout as a table. */
export function ProgressChart({ exercise }: { exercise: ExerciseProgress }) {
  const { color, series: palette, axis, grid, tooltip } = useChartStyle();
  const metrics = metricsFor(exercise);
  const [chosen, setChosen] = useState<Metric>(metrics[0]);
  const metric = metrics.includes(chosen) ? chosen : metrics[0];
  const { series, rows } = chartSeries(exercise, metric);

  return (
    <Card id="progress-chart">
      <CardHeader
        title={exercise.name}
        description={[exercise.muscleGroup, workoutCount(exercise.points.length)].filter(Boolean).join(" · ")}
      />
      <div className="mb-4 flex flex-wrap gap-2" role="group" aria-label="Metric">
        {metrics.map((option) => (
          <ChoiceChip key={option} selected={option === metric} onClick={() => setChosen(option)}>
            {metricLabels[option]}
          </ChoiceChip>
        ))}
      </div>
      <div className="h-[300px] w-full">
        <ResponsiveContainer>
          <LineChart data={rows} margin={{ top: 10, right: 12, left: -8, bottom: 0 }}>
            <CartesianGrid {...grid} />
            <XAxis dataKey="date" tickFormatter={(date: string) => shortDate.format(new Date(date))} {...axis} minTickGap={16} />
            <YAxis {...axis} width={48} domain={["auto", "auto"]} allowDecimals={inKg(metric)} />
            <Tooltip
              {...tooltip}
              cursor={{ stroke: color["ink-soft"], strokeWidth: 1 }}
              labelFormatter={(_, payload) => {
                const row = payload[0]?.payload as ChartRow | undefined;
                return row ? `${longDate.format(new Date(row.date))} · ${formatTarget(row.point.topWeight, row.point.topReps)} · ${effortLabel(row.point.perceivedEffort)}` : "";
              }}
              formatter={(value, name) => [formatValue(Number(value), metric), String(name)]}
            />
            {series.length > 1 ? <Legend iconType="plainline" wrapperStyle={{ fontSize: 12, color: color.ink }} /> : null}
            {series.map((name, index) => (
              <Line
                key={name}
                name={name}
                dataKey={(row: ChartRow) => row.values[name] ?? null}
                stroke={palette[index]}
                strokeWidth={2}
                dot={{ r: 4, fill: palette[index], stroke: color.surface, strokeWidth: 2 }}
                activeDot={{ r: 6, stroke: color.surface, strokeWidth: 2 }}
                connectNulls
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <Disclosure variant="inline" title="Every workout" className="mt-3">
        <Table>
          <thead>
            <TableRow>
              <TableHeaderCell>Date</TableHeaderCell>
              <TableHeaderCell>Variation</TableHeaderCell>
              <TableHeaderCell>Top set</TableHeaderCell>
              <TableHeaderCell numeric>Est. 1RM</TableHeaderCell>
              <TableHeaderCell numeric>Volume</TableHeaderCell>
              <TableHeaderCell numeric>Sets</TableHeaderCell>
              <TableHeaderCell>Effort</TableHeaderCell>
            </TableRow>
          </thead>
          <tbody>
            {[...exercise.points].reverse().map((point) => (
              <TableRow key={point.workoutId}>
                <DateCell>{point.date.slice(0, 10)}</DateCell>
                <TableCell>{point.variation ?? "—"}</TableCell>
                <TableCell>{formatTarget(point.topWeight, point.topReps)}</TableCell>
                <TableCell numeric>{formatValue(point.estimatedMax, "estimatedMax")}</TableCell>
                <TableCell numeric>{formatValue(point.volume, "volume")}</TableCell>
                <TableCell numeric>{point.sets}</TableCell>
                <TableCell>{effortLabel(point.perceivedEffort)}</TableCell>
              </TableRow>
            ))}
          </tbody>
        </Table>
      </Disclosure>
    </Card>
  );
}
