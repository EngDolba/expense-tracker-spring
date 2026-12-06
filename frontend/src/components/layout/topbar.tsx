import { Menu } from "lucide-react";
import { useLocation } from "react-router";
import { layoutCopy } from "@/components/layout/copy";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { currentNavItem } from "@/components/layout/nav-items";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { useCopy } from "@/lib/i18n";
import { modifierKeyLabel } from "@/lib/platform";

export function Topbar({ username, onOpenMenu }: { username: string; onOpenMenu: () => void }) {
  const t = useCopy(layoutCopy);
  const section = currentNavItem(useLocation().pathname);

  return (
    <header className="sticky top-0 z-30 border-b-2 border-border bg-paper">
      <div className="flex h-16 items-center gap-3 px-4 md:px-8">
        <Button
          variant="secondary"
          size="icon-sm"
          className="lg:hidden"
          onClick={onOpenMenu}
          aria-label={t.openMenu}
        >
          <Menu size={17} />
        </Button>

        <p className="min-w-0 truncate font-mono text-[11px] font-semibold caps text-ink-soft">
          <span className="max-sm:hidden">{t.appName} / </span>
          <span className="text-ink">{section ? t[section.page] : t.appName}</span>
        </p>

        <p className="ml-4 hidden items-center gap-1.5 text-xs text-ink-soft xl:flex" aria-hidden="true">
          <Kbd>{modifierKeyLabel}</Kbd>
          <Kbd>K</Kbd>
          <span>{t.searchShortcut}</span>
        </p>

        <div className="ml-auto flex items-center gap-2.5">
          <LanguageToggle />
          <span className="hidden h-8 items-center gap-2 rounded-md border-2 border-border bg-mint px-2.5 font-mono text-[11px] font-semibold text-on-accent shadow-hard-sm sm:inline-flex">
            <span aria-hidden="true" className="size-2 rounded-full border-[1.5px] border-current" />
            <span className="sr-only">{t.signedInAs} </span>
            {username}
          </span>
          <ThemeToggle />
        </div>
      </div>
    </header>
  );
}
