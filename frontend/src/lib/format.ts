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
