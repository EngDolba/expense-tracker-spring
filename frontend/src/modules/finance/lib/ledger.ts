/** Pure sums over the ledgers' records, for the figures a page derives from what it loaded. */

import type { CategoryTreeNode } from "@/modules/finance/lib/categories";
import type { AccountEvent, CategoryTotals, ExchangeRate } from "@/modules/finance/types";

export function sumAmounts(records: ReadonlyArray<{ amount: number }>) {
  return records.reduce((sum, record) => sum + record.amount, 0);
}

/** Each category's total and record count; records without a category are left out. */
export function totalsByCategory(
  records: ReadonlyArray<{ categoryId: string | null; amount: number }>,
): CategoryTotals {
  const totals: CategoryTotals = {};
  for (const { categoryId, amount } of records) {
    if (!categoryId) continue;
    const total = (totals[categoryId] ??= { amount: 0, count: 0 });
    total.amount += amount;
    total.count += 1;
  }
  return totals;
}

/** Each node's own total plus every descendant's, by category id. */
export function rollUpTotals(tree: CategoryTreeNode[], totals: CategoryTotals) {
  const rolled = new Map<string, { amount: number; count: number }>();
  const visit = (node: CategoryTreeNode) => {
    const total = { ...(totals[node.id] ?? { amount: 0, count: 0 }) };
    for (const child of node.children) {
      const childTotal = visit(child);
      total.amount += childTotal.amount;
      total.count += childTotal.count;
    }
    rolled.set(node.id, total);
    return total;
  };
  tree.forEach(visit);
  return rolled;
}

/**
 * What an account event does to its balance: increases and incoming transfers
 * add, decreases and outgoing transfers subtract, an adjustment is signed.
 */
export function accountEventImpact({ type, amount }: Pick<AccountEvent, "type" | "amount">) {
  switch (type) {
    case "INCREASE":
    case "TRANSFER_IN":
      return Math.abs(amount);
    case "DECREASE":
    case "TRANSFER_OUT":
      return -Math.abs(amount);
    case "ADJUSTMENT":
      return amount;
  }
}

/** The newest GEL rate per currency; GEL itself is 1. The API sends rates newest first. */
export function latestGelRates(rates: ReadonlyArray<ExchangeRate>) {
  const latest = new Map<string, number>([["GEL", 1]]);
  for (const rate of rates) {
    if (!latest.has(rate.currency)) latest.set(rate.currency, rate.gelRate);
  }
  return latest;
}

/** The accounts' total in GEL, and the currencies left out of it for want of a rate. */
export function gelValuation(
  accounts: ReadonlyArray<{ currency: string; balance: number }>,
  gelRates: ReadonlyMap<string, number>,
) {
  let total = 0;
  const missing = new Set<string>();
  for (const account of accounts) {
    const rate = gelRates.get(account.currency);
    if (rate === undefined) missing.add(account.currency);
    else total += account.balance * rate;
  }
  return { total, missing: [...missing] };
}
