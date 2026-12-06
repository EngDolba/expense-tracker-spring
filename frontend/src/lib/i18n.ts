import { readCookie } from "@/lib/cookies";
import { createStore, useStore } from "@/lib/external-store";

export type Locale = "ka" | "en";

const sharedKa = {
  appName: "ფინანსური ჟურნალი",
  dashboard: "მიმოხილვა",
  expenses: "ხარჯები",
  obligations: "ვალდებულებები",
  accounts: "ანგარიშები",
  categories: "კატეგორიები",
  imports: "იმპორტი",
  fitness: "ფიტნესი",
  logout: "გასვლა",
  newEntry: "ახალი ჩანაწერი",
  add: "დამატება",
  save: "შენახვა",
  delete: "წაშლა",
  actions: "მოქმედება",
  name: "სახელი",
  date: "თარიღი",
  type: "ტიპი",
  amount: "თანხა",
  category: "კატეგორია",
  note: "შენიშვნა",
  tags: "ტეგები",
  code: "კოდი",
  recipient: "მიმღები",
  account: "ანგარიში",
  currency: "ვალუტა",
  party: "მხარე",
  expense: "ხარჯი",
  income: "შემოსავალი",
  entryCount: (count: number) => `${count} ჩანაწერი`,
  noData: "ჩანაწერები ჯერ არ არის",
  databaseUnavailable:
    "ჟურნალი ვერ ჩაიტვირთა: სერვერი ან მისი მონაცემთა ბაზა მიუწვდომელია. განაახლეთ გვერდი, როცა აღდგება.",
};

export type SharedCopy = typeof sharedKa;

/** Words every feature uses. A feature's own texts live in a copy file beside it. */
export const sharedCopy: Record<Locale, SharedCopy> = {
  ka: sharedKa,
  en: {
    appName: "Financial Ledger",
    dashboard: "Overview",
    expenses: "Expenses",
    obligations: "Obligations",
    accounts: "Accounts",
    categories: "Categories",
    imports: "Import",
    fitness: "Fitness",
    logout: "Log out",
    newEntry: "New entry",
    add: "Add",
    save: "Save",
    delete: "Delete",
    actions: "Actions",
    name: "Name",
    date: "Date",
    type: "Type",
    amount: "Amount",
    category: "Category",
    note: "Note",
    tags: "Tags",
    code: "Code",
    recipient: "Recipient",
    account: "Account",
    currency: "Currency",
    party: "Party",
    expense: "Expense",
    income: "Income",
    entryCount: (count: number) => (count === 1 ? "1 entry" : `${count} entries`),
    noData: "No records yet",
    databaseUnavailable:
      "The ledger could not be loaded. The server or its database is unavailable; reload once it is back.",
  },
};

/**
 * A feature's texts in both languages, on top of the shared words. English
 * must have every key Georgian has, with the same types.
 */
export function defineCopy<T>(copy: { ka: T; en: NoInfer<T> }): Record<Locale, SharedCopy & T> {
  return { ka: { ...sharedCopy.ka, ...copy.ka }, en: { ...sharedCopy.en, ...copy.en } };
}

/** Georgian is the default; the choice lives in a cookie. */
const COOKIE = "ledger-locale";
const locale = createStore<Locale>(
  typeof document !== "undefined" && readCookie(COOKIE) === "en" ? "en" : "ka",
);

export const getLocale = locale.get;

export function setLocale(next: Locale) {
  document.cookie = `${COOKIE}=${next}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
  document.documentElement.lang = next;
  locale.set(next);
}

export const useLocale = () => useStore(locale);

/** The texts of `copy` in the current language. */
export function useCopy<T>(copy: Record<Locale, T>): T {
  return copy[useLocale()];
}
