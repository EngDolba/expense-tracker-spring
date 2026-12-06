// Applies the saved colour theme before the first paint, so a dark-mode user
// never sees a flash of the light page. Loaded as a file because the CSP does
// not allow inline scripts. Keep the key and its JSON value in step with
// src/lib/theme.ts.
try {
  if (JSON.parse(localStorage.getItem("ledger-theme")) === "dark") {
    document.documentElement.dataset.theme = "dark";
  }
} catch {
  // Storage can be blocked; the light theme is the default anyway.
}
