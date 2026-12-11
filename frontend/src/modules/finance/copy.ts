import { defineCopy, type Locale } from "@/lib/i18n";

const financeKa = {
  dashboard: "მიმოხილვა",
  expenses: "ხარჯები",
  obligations: "ვალდებულებები",
  accounts: "ანგარიშები",
  categories: "კატეგორიები",
  imports: "იმპორტი",
  reports: "ანალიტიკა",
  newEntry: "ახალი ჩანაწერი",
  category: "კატეგორია",
  tags: "ტეგები",
  code: "კოდი",
  recipient: "მიმღები",
  account: "ანგარიში",
  currency: "ვალუტა",
  party: "მხარე",
  expense: "ხარჯი",
  income: "შემოსავალი",
  entryCount: (count: number) => `${count} ჩანაწერი`,
};

export type FinanceWords = typeof financeKa;

/** The finance module's own vocabulary: page names and ledger terms. */
export const financeWords: Record<Locale, FinanceWords> = {
  ka: financeKa,
  en: {
    dashboard: "Overview",
    expenses: "Expenses",
    obligations: "Obligations",
    accounts: "Accounts",
    categories: "Categories",
    imports: "Import",
    reports: "Reports",
    newEntry: "New entry",
    category: "Category",
    tags: "Tags",
    code: "Code",
    recipient: "Recipient",
    account: "Account",
    currency: "Currency",
    party: "Party",
    expense: "Expense",
    income: "Income",
    entryCount: (count: number) => (count === 1 ? "1 entry" : `${count} entries`),
  },
};

/** The shared words plus finance's own, for components with no copy file of their own. */
export const financeCopy = defineCopy(financeWords);

/** A finance feature's texts, on top of the shared and finance words. */
export function defineFinanceCopy<T>(copy: { ka: T; en: NoInfer<T> }) {
  return defineCopy<FinanceWords & T>({
    ka: { ...financeWords.ka, ...copy.ka },
    en: { ...financeWords.en, ...copy.en },
  });
}

/** A finance word in both languages, for the module's nav labels. */
export function bothLanguages(key: { [K in keyof FinanceWords]: FinanceWords[K] extends string ? K : never }[keyof FinanceWords]) {
  return { ka: financeWords.ka[key], en: financeWords.en[key] };
}
