import { useLocale, type Locale } from "@/lib/i18n";

/** The Intl locale numbers are written in for each app language. */
const intlLocale: Record<Locale, string> = { ka: "ka-GE", en: "en-US" };

/** Formats money in the app's current language: "1 234,50 ₾" in Georgian, "GEL 1,234.50" in English. */
export function useFormatMoney() {
  const locale = intlLocale[useLocale()];
  return (value: number, currency = "GEL") =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
}

/**
 * A plain amount for a label on a chart whose currency is said elsewhere:
 * "486.19", or "486" when `whole` (where labels are crowded). Amounts under 1
 * keep their decimals even then, rather than read as "0".
 */
export function useFormatAmount() {
  const locale = intlLocale[useLocale()];
  return (value: number, whole = false) => {
    const digits = whole && Math.abs(value) >= 1 ? 0 : 2;
    return new Intl.NumberFormat(locale, { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
  };
}

/** Short amounts for chart axes: "1.2K" in English, "1,2 ათ." in Georgian. */
export function useFormatCompact() {
  const locale = intlLocale[useLocale()];
  return (value: number) => new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(value);
}

/** A month key ("2024-10") as "Oct 2024" in the app's language. */
export function useFormatMonth() {
  const locale = intlLocale[useLocale()];
  return (month: string) =>
    new Intl.DateTimeFormat(locale, { month: "short", year: "numeric", timeZone: "UTC" }).format(
      new Date(`${month}-01T00:00:00Z`),
    );
}

/** An ISO date ("2024-06-07") as "7 Jun 2024" in the app's language. */
export function useFormatDay() {
  const locale = intlLocale[useLocale()];
  return (day: string) =>
    new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(
      new Date(`${day}T00:00:00Z`),
    );
}

/** A share (0.42) as a whole percentage ("42%"). */
export function useFormatShare() {
  const locale = intlLocale[useLocale()];
  return (share: number) => new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format(share);
}
