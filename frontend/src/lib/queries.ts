import { useQuery } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api";
import type { AccountsPage, CategoriesPage, DashboardData, ExpensesPage, ObligationsPage } from "@/lib/types/finance";
import type { ActiveWorkout, FitnessPage } from "@/lib/types/fitness";
import type { ImportBatch, ImportDetail } from "@/lib/types/imports";

export const sessionKey = ["session"];

export function useSession() {
  return useQuery({
    queryKey: sessionKey,
    queryFn: () => api<{ username: string }>("/api/auth/me"),
    staleTime: 5 * 60_000,
  });
}

/**
 * One page's data, keyed by its path. A failed load renders the page with
 * `fallback` and `unavailable` set instead of crashing; `notFound` tells a
 * missing record apart from a server that is down.
 */
function usePage<T>(path: string, fallback: T) {
  const query = useQuery({ queryKey: [path], queryFn: () => api<T>(path) });
  return {
    data: query.data ?? fallback,
    loading: query.isPending,
    unavailable: query.isError,
    notFound: query.error instanceof ApiError && query.error.status === 404,
  };
}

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

export const useImportDetail = (id: string) => usePage<ImportDetail | null>(`/api/imports/${id}`, null);

export const useFitnessPage = () =>
  usePage<FitnessPage>("/api/fitness", {
    exercises: [],
    plans: [],
    nextPlanDayId: null,
    activeWorkouts: [],
    workouts: [],
  });

export const useActiveWorkout = (id: string) => usePage<ActiveWorkout | null>(`/api/fitness/workouts/${id}`, null);
