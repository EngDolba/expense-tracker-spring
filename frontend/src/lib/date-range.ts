/** A span of calendar days, both ends included, as ISO dates ("2024-10-23"). */
export type DateRange = { from: string; to: string };

/** A date as its ISO calendar day in UTC. */
export const isoDate = (date: Date) => date.toISOString().slice(0, 10);

/** Whether `value` is a real calendar date in ISO form. */
export function isIsoDate(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && isoDate(date) === value;
}

/**
 * Whether a date box holds a date worth acting on: whole, real, and in a
 * plausible year. A year typed by hand passes through 0002, 0020 and 0202 on
 * its way to 2022; none of those should reload anything.
 */
export function isPlausibleDate(value: string) {
  return isIsoDate(value) && value >= "1900-01-01" && value <= "2100-12-31";
}

/** The range with one end moved; the other end follows rather than leave the range backwards. */
export function withEnd(range: DateRange, end: keyof DateRange, value: string): DateRange {
  if (end === "from") return { from: value, to: value > range.to ? value : range.to };
  return { from: value < range.from ? value : range.from, to: value };
}
