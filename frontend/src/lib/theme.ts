import { createStore, useStore } from "@/lib/external-store";
import { writeStored } from "@/lib/storage";

export type Theme = "light" | "dark";

/** Also read by public/theme-init.js, which applies the saved theme before the first paint. */
const STORAGE_KEY = "ledger-theme";

const theme = createStore<Theme>(
  typeof document !== "undefined" && document.documentElement.dataset.theme === "dark" ? "dark" : "light",
);

export function setTheme(next: Theme) {
  if (next === "dark") document.documentElement.dataset.theme = "dark";
  else delete document.documentElement.dataset.theme;
  writeStored(STORAGE_KEY, next);
  theme.set(next);
}

export const useTheme = () => useStore(theme);

/**
 * Resolved values of CSS custom properties, refreshed when the theme changes.
 * For libraries such as Recharts that write colours into SVG attributes, where
 * var() is not understood.
 */
export function useCssVariables<const Names extends readonly string[]>(
  names: Names,
): Record<Names[number], string> {
  // Subscribing re-renders on a theme change, which re-reads the values below.
  useTheme();
  const style = getComputedStyle(document.documentElement);
  return Object.fromEntries(
    names.map((name) => [name, style.getPropertyValue(`--${name}`).trim()]),
  ) as Record<Names[number], string>;
}
