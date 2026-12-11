import { LogOut, Menu } from "lucide-react";
import { Link, useLocation } from "react-router";
import { currentNavItem, type AppModule } from "@/app-module";
import { BrandMark } from "@/components/layout/brand";
import { layoutCopy } from "@/components/layout/copy";
import { LanguageToggle } from "@/components/layout/language-toggle";
import { ThemeToggle } from "@/components/layout/theme-toggle";
import { Button } from "@/components/ui/button";
import { Kbd } from "@/components/ui/kbd";
import { logout } from "@/lib/actions/auth";
import { useCopy, useLocale } from "@/lib/i18n";
import { modifierKeyLabel } from "@/lib/platform";

export function Topbar({
  username,
  module,
  onOpenMenu,
}: {
  username: string;
  /** Absent on the launcher, which has no sidebar: the bar then carries the brand and the logout. */
  module: AppModule | undefined;
  onOpenMenu: () => void;
}) {
  const t = useCopy(layoutCopy);
  const locale = useLocale();
  const { pathname } = useLocation();
  const page = module ? currentNavItem(module, pathname) : undefined;

  return (
    <header className="sticky top-0 z-30 border-b-2 border-border bg-paper">
      <div className="flex h-16 items-center gap-3 px-4 md:px-8">
        {module ? (
          <>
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
              <span className={page ? undefined : "text-ink"}>{module.name[locale]}</span>
              {page ? <span className="text-ink"> / {page.label[locale]}</span> : null}
            </p>
          </>
        ) : (
          <Link to="/" className="flex min-w-0 items-center gap-3 rounded-md">
            <BrandMark />
            <span className="truncate text-[13px] font-extrabold caps">{t.appName}</span>
          </Link>
        )}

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
          {module ? null : (
            <Button variant="secondary" size="icon-sm" onClick={() => void logout()} aria-label={t.logout} title={t.logout}>
              <LogOut size={16} />
            </Button>
          )}
        </div>
      </div>
    </header>
  );
}
