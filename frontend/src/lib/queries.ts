import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { api, ApiError } from "@/lib/api";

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
 * missing record apart from a server that is down. Each module builds its
 * own queries on this. With `keepPrevious`, a change of path (a new filter)
 * keeps the last data on screen instead of falling back.
 */
export function usePage<T>(path: string, fallback: T, { keepPrevious = false } = {}) {
  const query = useQuery({
    queryKey: [path],
    queryFn: () => api<T>(path),
    // A page whose path carries its filters keeps showing the last result while the next one loads.
    placeholderData: keepPrevious ? keepPreviousData : undefined,
  });
  return {
    data: query.data ?? fallback,
    loading: query.isPending,
    /** The data is the previous path's, shown while this one loads. */
    refreshing: query.isPlaceholderData,
    unavailable: query.isError,
    notFound: query.error instanceof ApiError && query.error.status === 404,
  };
}
