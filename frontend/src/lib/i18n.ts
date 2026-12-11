import { readCookie } from "@/lib/cookies";
import { createStore, useStore } from "@/lib/external-store";

export type Locale = "ka" | "en";

const sharedKa = {
  appName: "ჟურნალი",
  allModules: "ყველა მოდული",
  logout: "გასვლა",
  add: "დამატება",
  save: "შენახვა",
  delete: "წაშლა",
  actions: "მოქმედება",
  name: "სახელი",
  date: "თარიღი",
  type: "ტიპი",
  amount: "თანხა",
  note: "შენიშვნა",
  noData: "ჩანაწერები ჯერ არ არის",
  databaseUnavailable:
    "ჟურნალი ვერ ჩაიტვირთა: სერვერი ან მისი მონაცემთა ბაზა მიუწვდომელია. განაახლეთ გვერდი, როცა აღდგება.",
};

export type SharedCopy = typeof sharedKa;

/**
 * Words the whole app uses. A module's own vocabulary lives in the module,
 * and a feature's texts in a copy file beside it.
 */
export const sharedCopy: Record<Locale, SharedCopy> = {
  ka: sharedKa,
  en: {
    appName: "Ledger",
    allModules: "All modules",
    logout: "Log out",
    add: "Add",
    save: "Save",
    delete: "Delete",
    actions: "Actions",
    name: "Name",
    date: "Date",
    type: "Type",
    amount: "Amount",
    note: "Note",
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
