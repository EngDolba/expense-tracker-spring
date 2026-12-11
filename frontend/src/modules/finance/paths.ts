const base = "/finance";

/** Every finance URL, so the base path is written once. */
export const financePaths = {
  home: base,
  expenses: `${base}/expenses`,
  newEntry: `${base}/expenses#new-entry`,
  obligations: `${base}/obligations`,
  accounts: `${base}/accounts`,
  categories: `${base}/categories`,
  reports: `${base}/reports`,
  imports: `${base}/imports`,
  importDetail: (id: string, query = "") => `${base}/imports/${id}${query}`,
} as const;
