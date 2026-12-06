import { useEffect } from "react";

/** The browser tab title: "Expenses · Financial Ledger". */
export function useTitle(title: string) {
  useEffect(() => {
    document.title = `${title} · Financial Ledger`;
  }, [title]);
}
