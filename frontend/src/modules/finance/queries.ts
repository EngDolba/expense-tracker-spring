import { usePage } from "@/lib/queries";
import type { ImportBatch, ImportDetail } from "@/modules/finance/import-types";
import type { DateRange } from "@/modules/finance/lib/report";
import type {
  AccountsPage,
  CategoriesPage,
  DashboardData,
  ExpensesPage,
  FinanceReport,
  ObligationsPage,
} from "@/modules/finance/types";

export const useDashboardData = () =>
  usePage<DashboardData>("/api/dashboard", {
    expenseTotal: 0,
    incomeTotal: 0,
    expenseCount: 0,
    outstanding: 0,
    accountSummaries: [],
    accountGelTotal: 0,
    missingRates: [],
    categories: [],
    categoryTotals: {},
    trend: [],
  });

export const useExpensesPage = () =>
  usePage<ExpensesPage>("/api/expenses", { entries: [], categories: [], rules: [] });

export const useObligationsPage = () =>
  usePage<ObligationsPage>("/api/obligations", { parties: [], cases: [], entries: [], categories: [] });

export const useAccountsPage = () => usePage<AccountsPage>("/api/accounts", { accounts: [], rates: [] });

export const useCategoriesPage = () => usePage<CategoriesPage>("/api/categories", { categories: [], codes: [] });

export const useImportBatches = () => usePage<ImportBatch[]>("/api/imports", []);

export const useImportDetail = (id: string) =>
  usePage<ImportDetail | null>(`/api/imports/${encodeURIComponent(id)}`, null);

export const useFinanceReport = ({ from, to }: DateRange) =>
  usePage<FinanceReport>(
    `/api/reports/finance?${new URLSearchParams({ from, to })}`,
    { from, to, entries: [], categories: [], budgets: [] },
    { keepPrevious: true },
  );
