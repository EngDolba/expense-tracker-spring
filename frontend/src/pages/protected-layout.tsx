import { useEffect } from "react";
import { Navigate, Outlet, useLocation } from "react-router";
import { AppShell } from "@/components/layout/app-shell";
import { Notice } from "@/components/ui/notice";
import { ApiError } from "@/lib/api";
import { clearNotices, dismissNotice, useNotices } from "@/lib/notices";
import { useSession } from "@/lib/queries";
import { useHashScroll } from "@/lib/use-hash-scroll";
import { moduleForPath } from "@/modules";

/**
 * Every page but /login: needs a session, renders inside the app shell. The
 * URL decides the module, and with it the sidebar; the launcher has none.
 */
export function ProtectedLayout() {
  const session = useSession();
  const location = useLocation();
  const module = moduleForPath(location.pathname);
  useHashScroll();

  // Errors belong to the page they happened on.
  useEffect(() => clearNotices(), [location.pathname]);

  if (session.isPending) return <div className="min-h-dvh bg-paper" aria-busy="true" />;
  if (session.error instanceof ApiError && session.error.status === 401) {
    const next = encodeURIComponent(location.pathname + location.search);
    return <Navigate to={`/login?next=${next}`} replace />;
  }

  return (
    <AppShell username={session.data?.username ?? ""} module={module}>
      <Notices />
      <Outlet />
    </AppShell>
  );
}

function Notices() {
  const notices = useNotices();
  if (!notices.length) return null;
  return (
    <div className="mb-6 grid grid-cols-1 gap-2" role="alert">
      {notices.map((notice) => (
        <Notice kind="error" key={notice.id} onDismiss={() => dismissNotice(notice.id)}>
          {notice.message}
        </Notice>
      ))}
    </div>
  );
}
