import { useCssVariables } from "@/lib/theme";

const TOKENS = [
  "chart-1",
  "chart-2",
  "chart-3",
  "chart-4",
  "chart-warning",
  "coral-ink",
  "line",
  "ink",
  "ink-soft",
  "surface",
  "border",
  "yellow-soft",
] as const;

/**
 * The colours and the axis, grid and tooltip props every chart shares.
 * Recharts writes colours into SVG attributes, which cannot read var(), so
 * they are read from the theme here and follow it when it changes.
 */
export function useChartStyle() {
  const color = useCssVariables(TOKENS);
  return {
    color,
    /** Categorical series colours in their validated order. */
    series: [color["chart-1"], color["chart-2"], color["chart-3"], color["chart-4"]],
    axis: { tickLine: false, axisLine: false, fontSize: 11, tick: { fill: color["ink-soft"] } },
    grid: { stroke: color.line, vertical: false },
    tooltip: {
      cursor: { fill: color["yellow-soft"] },
      contentStyle: {
        background: color.surface,
        border: `2px solid ${color.border}`,
        borderRadius: 6,
        boxShadow: `3px 3px 0 0 ${color.border}`,
      },
      labelStyle: { color: color["ink-soft"], fontSize: 11, fontFamily: "var(--font-mono)" },
      itemStyle: { color: color.ink, fontSize: 12, fontWeight: 600 },
    },
  };
}

/** A character of chart text is about this many times as wide as the font is tall. */
const CHAR_WIDTH = 0.6;

/**
 * The font size for a number written on a column, growing with the column.
 * A flat number grows with the column's width but is shrunk, if need be, to
 * fit inside it. An upright one is as tall as the column is wide, so its size
 * follows the width alone.
 */
export function columnLabelSize(width: number, chars: number, upright: boolean) {
  const clamp = (size: number, min: number, max: number) => Math.round(Math.min(max, Math.max(min, size)));
  if (upright) return clamp(width * 0.75, 9, 12);
  return clamp(Math.min(width / 4.5, width / (CHAR_WIDTH * chars)), 10, 18);
}
