import { Moon, Sun } from "lucide-react";
import { layoutCopy } from "@/components/layout/copy";
import { Button } from "@/components/ui/button";
import { useCopy } from "@/lib/i18n";
import { setTheme, useTheme } from "@/lib/theme";

export function ThemeToggle() {
  const t = useCopy(layoutCopy);
  const theme = useTheme();
  const next = theme === "dark" ? "light" : "dark";
  const label = next === "dark" ? t.darkTheme : t.lightTheme;
  return (
    <Button variant="secondary" size="icon-sm" onClick={() => setTheme(next)} aria-label={label} title={label}>
      {theme === "dark" ? <Sun size={16} /> : <Moon size={16} />}
    </Button>
  );
}
