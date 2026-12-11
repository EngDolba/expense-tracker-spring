/** The finance JSON the Spring Boot API returns; money arrives as plain numbers. */

import type { CategoryNode } from "@/modules/finance/lib/categories";

export type Category = CategoryNode & { order: number; archived: boolean };

/** Sum and number of records per category id. */
export type CategoryTotals = Record<string, { amount: number; count: number }>;

/** Codes are not sent: each is built from the category's place in the tree (categoryCode). */
export type CategoriesPage = { categories: Category[] };

export type ExpenseType = "EXPENSE" | "INCOME";

export type ExpenseEntry = {
  id: string;
  type: ExpenseType;
  amount: number;
  date: string;
  categoryId: string | null;
  category: Category | null;
  recipient: string;
  note: string;
  tags: string[];
  sourceCode: string | null;
  importBatchId: string | null;
  sourceRow: number | null;
  createdAt: string;
  updatedAt: string;
};

export type Rule = {
  id: string;
  keyword: string;
  categoryId: string | null;
  category: Category | null;
  tags: string[];
  priority: number;
  enabled: boolean;
};

export type ExpensesPage = { entries: ExpenseEntry[]; categories: Category[]; rules: Rule[] };

export type ObligationType = "OUTLAY" | "REIMBURSEMENT";

export type Party = {
  id: string;
  name: string;
  note: string;
  archived: boolean;
  outstanding: number;
  createdAt: string;
  updatedAt: string;
};

export type ObligationCase = {
  id: string;
  partyId: string;
  name: string;
  note: string;
  closed: boolean;
  createdAt: string;
};

export type ObligationEntry = {
  id: string;
  partyId: string;
  party: { id: string; name: string };
  caseId: string | null;
  case: { id: string; name: string } | null;
  type: ObligationType;
  amount: number;
  date: string;
  categoryId: string | null;
  category: Category | null;
  note: string;
  tags: string[];
  createdAt: string;
};

export type ObligationsPage = {
  parties: Party[];
  cases: ObligationCase[];
  entries: ObligationEntry[];
  categories: Category[];
};

export type AccountEventType = "INCREASE" | "DECREASE" | "TRANSFER_IN" | "TRANSFER_OUT" | "ADJUSTMENT";

export type AccountEvent = {
  id: string;
  accountId: string;
  counterpartyAccountId: string | null;
  type: AccountEventType;
  amount: number;
  date: string;
  note: string;
  transferGroupId: string | null;
  createdAt: string;
};

export type Account = {
  id: string;
  name: string;
  description: string;
  currency: string;
  openingBalance: number;
  archived: boolean;
  balance: number;
  createdAt: string;
  events: AccountEvent[];
};

export type ExchangeRate = { id: string; currency: string; date: string; gelRate: number };

export type AccountsPage = { accounts: Account[]; rates: ExchangeRate[] };

/** A monthly spending limit; `categoryId` null is the overall one. */
export type Budget = { id: string; categoryId: string | null; monthlyAmount: number };

/** The entries of a date range (both ends included), newest first, with what they roll up into. */
export type FinanceReport = {
  from: string;
  to: string;
  entries: ExpenseEntry[];
  categories: Category[];
  budgets: Budget[];
};

export type DashboardData = {
  expenseTotal: number;
  incomeTotal: number;
  expenseCount: number;
  outstanding: number;
  accountSummaries: Array<{ id: string; name: string; currency: string; balance: number; gelValue: number | null }>;
  accountGelTotal: number;
  missingRates: string[];
  categories: Category[];
  categoryTotals: CategoryTotals;
  trend: Array<{ month: string; expenses: number; income: number }>;
};
