import { createBrowserRouter } from "react-router";
import { setUnauthenticatedHandler } from "@/lib/api";
import { setNavigator } from "@/lib/navigation";
import { queryClient } from "@/lib/query-client";
import { appRoutes } from "@/routes";

export const router = createBrowserRouter(appRoutes);

// Actions navigate after their work is done; flushSync commits the new page in
// the same step as the URL change, so the old page never shows under the new URL.
setNavigator((to, options) => void router.navigate(to, { flushSync: true, ...options }));

// An expired session sends the user to sign in, then back to where they were.
setUnauthenticatedHandler(() => {
  const { pathname, search } = router.state.location;
  if (pathname === "/login") return;
  queryClient.clear();
  void router.navigate(`/login?next=${encodeURIComponent(pathname + search)}`, { replace: true });
});
