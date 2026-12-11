/**
 * The reports page's figures, all derived from one date range's entries, so
 * changing a filter or drilling in needs no new request. Dates are ISO
 * strings ("2024-10-23"), months their first seven characters ("2024-10").
 */

import { buildCategoryTree, descendantIds, type CategoryTreeNode } from "@/modules/finance/lib/categories";
import { rollUpTotals, sumAmounts, totalsByCategory } from "@/modules/finance/lib/ledger";
import type { Budget, Category, ExpenseEntry, ExpenseType } from "@/modules/finance/types";

export type DateRange = { from: string; to: string };

export const RANGE_PRESETS = ["month", "quarter", "year", "twelveMonths", "all"] as const;
export type RangePreset = (typeof RANGE_PRESETS)[number];

/** Where "all time" starts: before anything the ledger holds. */
const ALL_TIME_START = "2000-01-01";

const isoDate = (date: Date) => date.toISOString().slice(0, 10);

/** The first day of the month `monthsBack` months before the one `today` is in. */
function monthStart(today: string, monthsBack: number) {
  const [year, month] = today.split("-").map(Number);
  return isoDate(new Date(Date.UTC(year, month - 1 - monthsBack, 1)));
}

/** Each preset runs to today: this month, the last 3 or 12 months, this year, or everything. */
export function presetRange(preset: RangePreset, today: string): DateRange {
  const from: Record<RangePreset, string> = {
    month: monthStart(today, 0),
    quarter: monthStart(today, 2),
    year: `${today.slice(0, 4)}-01-01`,
    twelveMonths: monthStart(today, 11),
    all: ALL_TIME_START,
  };
  return { from: from[preset], to: today };
}

/** The preset a range is, if it is one. */
export function matchingPreset(range: DateRange, today: string): RangePreset | null {
  return (
    RANGE_PRESETS.find((preset) => {
      const candidate = presetRange(preset, today);
      return candidate.from === range.from && candidate.to === range.to;
    }) ?? null
  );
}

/** Whether `value` is a real calendar date in ISO form. */
function isIsoDate(value: string | null): value is string {
  if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && isoDate(date) === value;
}

/**
 * Whether a date box holds a date worth reporting on: whole, real, and in a
 * plausible year. A year typed by hand passes through 0002, 0020 and 0202 on
 * its way to 2022; none of those should reload the page.
 */
export function isPlausibleDate(value: string) {
  return isIsoDate(value) && value >= "1900-01-01" && value <= "2100-12-31";
}

/** The range with one end moved; the other end follows rather than leave the range backwards. */
export function withEnd(range: DateRange, end: keyof DateRange, value: string): DateRange {
  if (end === "from") return { from: value, to: value > range.to ? value : range.to };
  return { from: value < range.from ? value : range.from, to: value };
}

/** The range a page address asks for, or the last three months when it asks for none or a broken one. */
export function readRange(from: string | null, to: string | null, today: string): DateRange {
  return isIsoDate(from) && isIsoDate(to) && from <= to ? { from, to } : presetRange("quarter", today);
}

const ofType = (entries: ExpenseEntry[], type: ExpenseType) => entries.filter((entry) => entry.type === type);

export const expensesOf = (entries: ExpenseEntry[]) => ofType(entries, "EXPENSE");

/** The entries in a category's branch (the category and everything under it); all of them for null. */
export function inBranch(entries: ExpenseEntry[], categories: Category[], categoryId: string | null) {
  if (!categoryId) return entries;
  const branch = descendantIds(categories, categoryId).add(categoryId);
  return entries.filter((entry) => entry.categoryId !== null && branch.has(entry.categoryId));
}

/** Money in and out; `savedShare` is the part of income not spent, null without income. */
export function cashFlow(entries: ExpenseEntry[]) {
  const income = sumAmounts(ofType(entries, "INCOME"));
  const expenses = sumAmounts(ofType(entries, "EXPENSE"));
  return { income, expenses, net: income - expenses, savedShare: income > 0 ? (income - expenses) / income : null };
}

/** The categories from the top of the tree down to `categoryId`, for a breadcrumb. */
export function categoryPath(categories: Category[], categoryId: string | null): Category[] {
  const byId = new Map(categories.map((category) => [category.id, category]));
  const path: Category[] = [];
  for (let current = categoryId ? byId.get(categoryId) : undefined; current; ) {
    path.unshift(current);
    current = current.parentId ? byId.get(current.parentId) : undefined;
  }
  return path;
}

type Row = { amount: number; count: number } & (
  | { kind: "branch"; category: { id: string; name: string }; drillable: boolean }
  | { kind: "direct"; category: { id: string; name: string } }
  | { kind: "uncategorised" }
);

/**
 * One row of a breakdown level: a branch (with everything under it), the
 * entries filed on the parent category itself, or those with no category,
 * with its share of the level.
 */
export type BreakdownRow = Row & { share: number };

function findNode(nodes: CategoryTreeNode[], id: string): CategoryTreeNode | undefined {
  for (const node of nodes) {
    if (node.id === id) return node;
    const found = findNode(node.children, id);
    if (found) return found;
  }
  return undefined;
}

/**
 * Where the expenses went, one level of the tree at a time: the children of
 * `parentId` (the top level for null), largest first, each with its share of
 * the level. Rows with nothing spent are left out; a branch is drillable when
 * money went into one of its children.
 */
export function breakdown(expenses: ExpenseEntry[], categories: Category[], parentId: string | null): BreakdownRow[] {
  const tree = buildCategoryTree(categories);
  const totals = totalsByCategory(expenses);
  const rolled = rollUpTotals(tree, totals);
  const spent = (id: string) => rolled.get(id) ?? { amount: 0, count: 0 };
  const parent = parentId ? findNode(tree, parentId) : undefined;

  const rows: Row[] = (parent ? parent.children : tree).map((node) => ({
    kind: "branch",
    category: { id: node.id, name: node.name },
    ...spent(node.id),
    drillable: node.children.some((child) => spent(child.id).amount > 0),
  }));
  if (parent) {
    const own = totals[parent.id];
    if (own) rows.push({ kind: "direct", category: { id: parent.id, name: parent.name }, ...own });
  } else {
    const loose = expenses.filter((entry) => !entry.categoryId);
    if (loose.length) rows.push({ kind: "uncategorised", amount: sumAmounts(loose), count: loose.length });
  }

  const whole = rows.reduce((sum, row) => sum + row.amount, 0);
  return rows
    .filter((row) => row.amount > 0)
    .map((row): BreakdownRow => ({ ...row, share: row.amount / whole }))
    .sort((a, b) => b.amount - a.amount);
}

/** The months from `from` to `to`, oldest first. */
export function monthsBetween(from: string, to: string) {
  const months: string[] = [];
  const [year, month] = from.split("-").map(Number);
  for (let index = 0; ; index++) {
    const key = isoDate(new Date(Date.UTC(year, month - 1 + index, 1))).slice(0, 7);
    if (key > to.slice(0, 7)) return months;
    months.push(key);
  }
}

export type PeriodTotal = { key: string; amount: number };

function totalsBy(expenses: ExpenseEntry[], keyOf: (date: string) => string, keys: string[]): PeriodTotal[] {
  const totals = new Map(keys.map((key) => [key, 0]));
  for (const entry of expenses) {
    const key = keyOf(entry.date);
    if (totals.has(key)) totals.set(key, (totals.get(key) ?? 0) + entry.amount);
  }
  return keys.map((key) => ({ key, amount: totals.get(key) ?? 0 }));
}

/**
 * Expenses per month of the range, empty months included, from the first
 * month that has any (so "all time" does not start with years of nothing).
 */
export function spendingByMonth(expenses: ExpenseEntry[], range: DateRange): PeriodTotal[] {
  if (!expenses.length) return [];
  const first = expenses.reduce((min, entry) => (entry.date < min ? entry.date : min), range.to);
  return totalsBy(expenses, (date) => date.slice(0, 7), monthsBetween(first > range.from ? first : range.from, range.to));
}

/** Expenses on each day of `month`. */
export function spendingByDay(expenses: ExpenseEntry[], month: string): PeriodTotal[] {
  const [year, monthIndex] = month.split("-").map(Number);
  const days = new Date(Date.UTC(year, monthIndex, 0)).getUTCDate();
  const keys = Array.from({ length: days }, (_, day) => `${month}-${String(day + 1).padStart(2, "0")}`);
  return totalsBy(expenses, (date) => date, keys);
}

/** From this share of the limit on, a budget is shown as nearly spent. */
export const NEAR_LIMIT = 0.8;

export type BudgetState = "ok" | "near" | "over";

export type BudgetStatus = {
  budget: Budget;
  /** Null for the overall budget. */
  category: Category | null;
  spent: number;
  share: number;
  state: BudgetState;
};

/**
 * The budgets that apply to what the page shows: all of them unfiltered;
 * filtered to a category, the ones on it or inside its branch.
 */
export function budgetsInScope(budgets: Budget[], categories: Category[], categoryId: string | null) {
  if (!categoryId) return budgets;
  const branch = descendantIds(categories, categoryId).add(categoryId);
  return budgets.filter((budget) => budget.categoryId !== null && branch.has(budget.categoryId));
}

/** Each budget against the expenses of its branch (all of them for the overall one) in `month`, overall first. */
export function budgetStatuses(
  expenses: ExpenseEntry[],
  categories: Category[],
  budgets: Budget[],
  month: string,
): BudgetStatus[] {
  const inMonth = expenses.filter((entry) => entry.date.startsWith(month));
  const byId = new Map(categories.map((category) => [category.id, category]));
  return [...budgets]
    .sort((a, b) => Number(a.categoryId !== null) - Number(b.categoryId !== null))
    .map((budget) => {
      const spent = sumAmounts(inBranch(inMonth, categories, budget.categoryId));
      const share = spent / budget.monthlyAmount;
      return {
        budget,
        category: budget.categoryId ? (byId.get(budget.categoryId) ?? null) : null,
        spent,
        share,
        state: share > 1 ? "over" : share >= NEAR_LIMIT ? "near" : "ok",
      };
    });
}
