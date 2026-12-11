// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ReportFilters } from "@/modules/finance/pages/reports/filters";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

function renderFilters() {
  const onRange = vi.fn();
  render(
    <ReportFilters
      range={{ from: "2024-09-01", to: "2024-11-05" }}
      today="2024-11-05"
      categories={[]}
      categoryId={null}
      onRange={onRange}
      onCategory={() => {}}
    />,
  );
  return { onRange, from: screen.getByDisplayValue("2024-09-01"), to: screen.getByDisplayValue("2024-11-05") };
}

describe("ReportFilters dates", () => {
  it("waits for a whole, sensible date instead of reloading on every digit of a typed year", () => {
    const { onRange, from } = renderFilters();

    // The browser reports a year typed by hand digit by digit: 0002, 0020, 0202, 2022.
    for (const value of ["0002-09-01", "0020-09-01", "0202-09-01"]) {
      fireEvent.change(from, { target: { value } });
    }
    act(() => vi.advanceTimersByTime(2_000));
    expect(onRange).not.toHaveBeenCalled();
    expect(from).toHaveValue("0202-09-01");

    fireEvent.change(from, { target: { value: "2022-09-01" } });
    expect(onRange).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(2_000));
    expect(onRange).toHaveBeenCalledExactlyOnceWith({ from: "2022-09-01", to: "2024-11-05" });
  });

  it("applies at once when the box is left", () => {
    const { onRange, to } = renderFilters();
    fireEvent.change(to, { target: { value: "2024-10-31" } });
    fireEvent.blur(to);
    expect(onRange).toHaveBeenCalledExactlyOnceWith({ from: "2024-09-01", to: "2024-10-31" });
  });

  it("moves the other end rather than refusing a backwards range", () => {
    const { onRange, to } = renderFilters();
    fireEvent.change(to, { target: { value: "2023-01-15" } });
    fireEvent.blur(to);
    expect(onRange).toHaveBeenCalledExactlyOnceWith({ from: "2023-01-15", to: "2023-01-15" });
  });
});
