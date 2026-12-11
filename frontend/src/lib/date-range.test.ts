import { describe, expect, it } from "vitest";
import { isPlausibleDate, withEnd } from "@/lib/date-range";

describe("date ranges", () => {
  it("treats a half-typed year as not a date yet", () => {
    expect(["0002-09-01", "0202-09-01", "2024-02-30", "", "3024-01-01"].some(isPlausibleDate)).toBe(false);
    expect(isPlausibleDate("2022-09-01")).toBe(true);
  });

  it("moves the other end of a range rather than leave it backwards", () => {
    const range = { from: "2024-09-01", to: "2024-11-05" };
    expect(withEnd(range, "from", "2024-10-01")).toEqual({ from: "2024-10-01", to: "2024-11-05" });
    expect(withEnd(range, "from", "2025-01-01")).toEqual({ from: "2025-01-01", to: "2025-01-01" });
    expect(withEnd(range, "to", "2023-01-15")).toEqual({ from: "2023-01-15", to: "2023-01-15" });
  });
});
