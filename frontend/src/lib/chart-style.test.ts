import { describe, expect, it } from "vitest";
import { columnLabelSize } from "@/lib/chart-style";

describe("columnLabelSize", () => {
  it("writes bigger numbers on wider columns, up to a limit", () => {
    expect(columnLabelSize(40, 6, false)).toBe(10);
    expect(columnLabelSize(72, 6, false)).toBe(16);
    expect(columnLabelSize(120, 6, false)).toBe(18);
  });

  it("shrinks a long number to fit its column", () => {
    expect(columnLabelSize(72, 6, false)).toBeGreaterThan(columnLabelSize(72, 9, false));
    expect(columnLabelSize(72, 9, false) * 0.6 * 9).toBeLessThanOrEqual(72);
  });

  it("keeps upright numbers no taller than their column is wide", () => {
    expect(columnLabelSize(8, 3, true)).toBe(9);
    expect(columnLabelSize(14, 3, true)).toBe(11);
    expect(columnLabelSize(40, 3, true)).toBe(12);
  });
});
