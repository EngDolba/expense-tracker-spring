import { describe, expect, it } from "vitest";
import { accountEventImpact, gelValuation, latestGelRates, sumAmounts, totalsByCategory } from "@/modules/finance/lib/ledger";

describe("ledger sums", () => {
  it("totals records per category and skips uncategorised ones", () => {
    expect(
      totalsByCategory([
        { categoryId: "food", amount: 10 },
        { categoryId: "food", amount: 2.5 },
        { categoryId: "rent", amount: 700 },
        { categoryId: null, amount: 99 },
      ]),
    ).toEqual({ food: { amount: 12.5, count: 2 }, rent: { amount: 700, count: 1 } });
    expect(sumAmounts([{ amount: 10 }, { amount: 20 }])).toBe(30);
  });

  it("signs account events by what they do to the balance", () => {
    const opening = 100;
    const balance = [
      { type: "INCREASE", amount: 20 },
      { type: "DECREASE", amount: 5 },
      { type: "TRANSFER_OUT", amount: 15 },
      { type: "TRANSFER_IN", amount: 1 },
      { type: "ADJUSTMENT", amount: -2 },
    ] as const;
    expect(balance.reduce((total, event) => total + accountEventImpact(event), opening)).toBe(99);
  });

  it("values accounts in GEL with the newest rate and names the currencies without one", () => {
    const rates = latestGelRates([
      { id: "2", currency: "USD", date: "2026-02-01", gelRate: 2.7 },
      { id: "1", currency: "USD", date: "2026-01-01", gelRate: 2.5 },
    ]);
    expect(rates.get("USD")).toBe(2.7);
    expect(
      gelValuation(
        [
          { currency: "GEL", balance: 30 },
          { currency: "USD", balance: 100 },
          { currency: "EUR", balance: 5 },
          { currency: "EUR", balance: 6 },
        ],
        rates,
      ),
    ).toEqual({ total: 300, missing: ["EUR"] });
  });
});
