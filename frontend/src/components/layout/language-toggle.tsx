import { Languages } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setLocale, useLocale } from "@/lib/i18n";

/** Switches between Georgian and English; shows the language it switches to. */
export function LanguageToggle() {
  const locale = useLocale();
  const target = locale === "ka" ? "en" : "ka";
  return (
    <Button
      variant="secondary"
      size="sm"
      onClick={() => setLocale(target)}
      aria-label="Change language"
      title={target === "en" ? "Switch to English" : "ქართულზე გადართვა"}
      className="font-mono"
    >
      <Languages size={15} />
      {target.toUpperCase()}
    </Button>
  );
}
