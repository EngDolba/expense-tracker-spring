import { Navigate, useLocation } from "react-router";

/** Sends an old link to its new home below `base`, keeping the rest of it: /imports/7?x#y → /finance/imports/7?x#y. */
export function MovedUnder({ base }: { base: string }) {
  const { pathname, search, hash } = useLocation();
  return <Navigate to={`${base}${pathname}${search}${hash}`} replace />;
}
