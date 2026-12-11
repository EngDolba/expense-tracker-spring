import { useEffect } from "react";
import { sharedCopy, useCopy } from "@/lib/i18n";

/** The browser tab title: "Expenses · Ledger". */
export function useTitle(title: string) {
  const { appName } = useCopy(sharedCopy);
  useEffect(() => {
    document.title = `${title} · ${appName}`;
  }, [title, appName]);
}
