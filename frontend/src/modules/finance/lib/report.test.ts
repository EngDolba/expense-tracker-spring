import { describe, expect, it } from "vitest";
import {
  breakdown,
  budgetsInScope,
  budgetStatuses,
  cashFlow,
  categoryPath,
  expensesOf,
  inBranch,
  matchingPreset,
  monthsBetween,
  isPlausibleDate,
  presetRange,
  readRange,
  withEnd,
  spendingByDay,
  spendingByMonth,
} from "@/modules/finance/lib/report";
import type { Category, ExpenseEntry } from "@/modules/finance/types";

const category = (id: string, parentId: string | null = null, order = 0): Category => ({
  id,
  name: id,
  parentId,
  order,
  archived: false,
});

// food > (work lunch, groceries); home > utilities > power
const categories = [
  category("food"),
  category("work", "food"),
  category("groceries", "food", 1),
  category("home", null, 1),
  category("utilities", "home"),
  category("power", "utilities"),
];

let next = 0;
const entry = (amount: number, date: string, categoryId: string | null, type: ExpenseEntry["type"] = "EXPENSE") =>
  ({ id: String(next++), type, amount, date, categoryId }) as ExpenseEntry;

const entries = [
  entry(10, "2024-10-02", "work"),
  entry(30, "2024-10-20", "groceries"),
  entry(5, "2024-10-21", "food"),
  entry(40, "2024-09-03", "power"),
  entry(7, "2024-09-04", null),
  entry(1000, "2024-10-01", null, "INCOME"),
];

describe("date ranges", () => {
  it("runs every preset to today", () => {
    expect(presetRange("month", "2024-10-23")).toEqual({ from: "2024-10-01", to: "2024-10-23" });
    expect(presetRange("quarter", "2024-01-15")).toEqual({ from: "2023-11-01", to: "2024-01-15" });
    expect(presetRange("year", "2024-10-23").from).toBe("2024-01-01");
    expect(presetRange("twelveMonths", "2024-10-23").from).toBe("2023-11-01");
    expect(presetRange("all", "2024-10-23").from).toBe("2000-01-01");
  });

  it("recognises a preset and a custom range", () => {
    expect(matchingPreset({ from: "2024-08-01", to: "2024-10-23" }, "2024-10-23")).toBe("quarter");
    expect(matchingPreset({ from: "2024-08-02", to: "2024-10-23" }, "2024-10-23")).toBeNull();
  });

  it("reads a range from the address, falling back to the last three months", () => {
    expect(readRange("2024-06-01", "2024-10-31", "2024-11-05")).toEqual({ from: "2024-06-01", to: "2024-10-31" });
    const fallback = { from: "2024-09-01", to: "2024-11-05" };
    expect(readRange(null, null, "2024-11-05")).toEqual(fallback);
    expect(readRange("2024-10-31", "2024-06-01", "2024-11-05")).toEqual(fallback);
    expect(readRange("2024-02-30", "2024-10-31", "2024-11-05")).toEqual(fallback);
    expect(readRange("June", "2024-10-31", "2024-11-05")).toEqual(fallback);
  });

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

  it("lists the months a range touches", () => {
    expect(monthsBetween("2024-11-15", "2025-02-01")).toEqual(["2024-11", "2024-12", "2025-01", "2025-02"]);
  });
});

describe("filters and totals", () => {
  it("keeps a category's whole branch", () => {
    expect(inBranch(entries, categories, "food").map((e) => e.amount)).toEqual([10, 30, 5]);
    expect(inBranch(entries, categories, "home").map((e) => e.amount)).toEqual([40]);
    expect(inBranch(entries, categories, null)).toHaveLength(entries.length);
  });

  it("sums cash flow and the share of income kept", () => {
    expect(cashFlow(entries)).toEqual({ income: 1000, expenses: 92, net: 908, savedShare: 0.908 });
    expect(cashFlow(expensesOf(entries)).savedShare).toBeNull();
  });

  it("walks a category's path from the top", () => {
    expect(categoryPath(categories, "power").map((c) => c.id)).toEqual(["home", "utilities", "power"]);
    expect(categoryPath(categories, null)).toEqual([]);
  });
});

describe("breakdown", () => {
  const expenses = expensesOf(entries);

  it("rolls the top level up, largest first, with uncategorised spending", () => {
    const rows = breakdown(expenses, categories, null);
    expect(rows.map((row) => [row.kind, row.amount])).toEqual([
      ["branch", 45],
      ["branch", 40],
      ["uncategorised", 7],
    ]);
    expect(rows[0].share).toBeCloseTo(45 / 92);
    expect(rows[0]).toMatchObject({ category: { id: "food" }, drillable: true });
  });

  it("drills into a branch, showing what was filed on the parent itself", () => {
    const rows = breakdown(expenses, categories, "food");
    expect(rows.map((row) => [row.kind, row.kind === "uncategorised" ? null : row.category.id, row.amount])).toEqual([
      ["branch", "groceries", 30],
      ["branch", "work", 10],
      ["direct", "food", 5],
    ]);
    expect(rows.every((row) => row.kind !== "branch" || !row.drillable)).toBe(true);
  });

  it("leaves out branches with nothing spent", () => {
    expect(breakdown(expenses, categories, "home")).toMatchObject([{ category: { id: "utilities" }, drillable: true }]);
    expect(breakdown([], categories, null)).toEqual([]);
  });
});

describe("spending over time", () => {
  const expenses = expensesOf(entries);

  it("totals each month from the first one with spending", () => {
    expect(spendingByMonth(expenses, { from: "2000-01-01", to: "2024-11-05" })).toEqual([
      { key: "2024-09", amount: 47 },
      { key: "2024-10", amount: 45 },
      { key: "2024-11", amount: 0 },
    ]);
    expect(spendingByMonth([], { from: "2024-01-01", to: "2024-12-31" })).toEqual([]);
  });

  it("totals every day of a month", () => {
    const days = spendingByDay(expenses, "2024-10");
    expect(days).toHaveLength(31);
    expect(days[1]).toEqual({ key: "2024-10-02", amount: 10 });
    expect(days[20]).toEqual({ key: "2024-10-21", amount: 5 });
    expect(spendingByDay(expenses, "2024-02")).toHaveLength(29);
  });
});

describe("budgets", () => {
  const budgets = [
    { id: "b-food", categoryId: "food", monthlyAmount: 50 },
    { id: "b-all", categoryId: null, monthlyAmount: 100 },
    { id: "b-power", categoryId: "power", monthlyAmount: 30 },
  ];

  it("measures each budget against its branch in one month, overall first", () => {
    const statuses = budgetStatuses(expensesOf(entries), categories, budgets, "2024-10");
    expect(statuses.map((s) => [s.budget.id, s.spent, s.state])).toEqual([
      ["b-all", 45, "ok"],
      ["b-food", 45, "near"],
      ["b-power", 0, "ok"],
    ]);
    expect(budgetStatuses(expensesOf(entries), categories, budgets, "2024-09")[2]).toMatchObject({
      spent: 40,
      state: "over",
    });
  });

  it("keeps the budgets inside a filtered branch", () => {
    expect(budgetsInScope(budgets, categories, null)).toHaveLength(3);
    expect(budgetsInScope(budgets, categories, "home").map((b) => b.id)).toEqual(["b-power"]);
    expect(budgetsInScope(budgets, categories, "work")).toEqual([]);
  });
});
