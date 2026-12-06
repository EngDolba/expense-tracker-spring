import { LogOut, PanelLeftClose, PanelLeftOpen, Plus, Search } from "lucide-react";
import { useId } from "react";
import { Link, useLocation } from "react-router";
import { BrandMark } from "@/components/layout/brand";
import { layoutCopy } from "@/components/layout/copy";
import { isCurrentPath, navSections, type NavItem } from "@/components/layout/nav-items";
import { Button, buttonStyles } from "@/components/ui/button";
import { IconTile } from "@/components/ui/icon-tile";
import { Kbd } from "@/components/ui/kbd";
import { logout } from "@/lib/actions/auth";
import { useCopy } from "@/lib/i18n";
import { modifierKeyLabel } from "@/lib/platform";
import { cn } from "@/lib/utils";

export type SidebarProps = {
  username: string;
  /** Icons only. The mobile drawer is never collapsed. */
  collapsed?: boolean;
  /** Present on the desktop sidebar only. */
  onToggleCollapsed?: () => void;
  onOpenSearch: () => void;
  /** Called after any link is followed, so the mobile drawer can close. */
  onNavigate?: () => void;
};

export function SidebarContent({
  username,
  collapsed = false,
  onToggleCollapsed,
  onOpenSearch,
  onNavigate,
}: SidebarProps) {
  const t = useCopy(layoutCopy);
  const { pathname } = useLocation();
  // The sidebar renders twice (desktop and the mobile drawer), so ids are per instance.
  const id = useId();
  const toggleLabel = collapsed ? t.expandSidebar : t.collapseSidebar;

  return (
    <div className={cn("flex h-full flex-col gap-5 py-5", collapsed ? "items-center px-3" : "px-4")}>
      <div className={cn("flex items-center gap-2", collapsed ? "flex-col" : "justify-between")}>
        <Link to="/dashboard" onClick={onNavigate} className="flex min-w-0 items-center gap-3 rounded-md">
          <BrandMark />
          <span className={cn("truncate text-[13px] font-extrabold caps", collapsed && "sr-only")}>
            {t.appName}
          </span>
        </Link>
        {onToggleCollapsed ? (
          <Button variant="ghost" size="icon-sm" onClick={onToggleCollapsed} aria-label={toggleLabel} title={toggleLabel}>
            {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          </Button>
        ) : null}
      </div>

      <button
        type="button"
        onClick={onOpenSearch}
        aria-label={t.searchPages}
        className={cn(
          "pressable flex h-10 shrink-0 items-center gap-2.5 rounded-md border-2 border-border bg-surface text-[13px] text-ink-soft",
          collapsed ? "w-10 justify-center" : "w-full px-3",
        )}
      >
        <Search size={16} className="shrink-0 text-ink" />
        {collapsed ? null : (
          <>
            <span className="flex-1 text-left">{t.search}</span>
            <Kbd>{modifierKeyLabel}</Kbd>
            <Kbd>K</Kbd>
          </>
        )}
      </button>

      <nav aria-label="Main navigation" className="-mx-1 flex min-h-0 flex-1 flex-col gap-5 overflow-y-auto px-1">
        {navSections.map((section) => (
          <div key={section.id} role="group" aria-labelledby={`${id}-${section.id}`} className="flex flex-col gap-1">
            <p
              id={`${id}-${section.id}`}
              className={cn(
                "mb-1 px-1.5 font-mono text-[10.5px] font-semibold caps text-ink-faint",
                collapsed && "sr-only",
              )}
            >
              {t[section.id]}
            </p>
            {section.items.map((item) => (
              <SidebarLink
                key={item.href}
                item={item}
                label={t[item.page]}
                current={isCurrentPath(pathname, item.href)}
                collapsed={collapsed}
                onNavigate={onNavigate}
              />
            ))}
          </div>
        ))}
      </nav>

      <div className={cn("flex w-full flex-col gap-3", collapsed && "items-center")}>
        <Link
          to="/expenses#new-entry"
          onClick={onNavigate}
          aria-label={collapsed ? t.newEntry : undefined}
          title={collapsed ? t.newEntry : undefined}
          className={buttonStyles({ variant: "primary", size: collapsed ? "icon" : "md", className: collapsed ? "" : "w-full" })}
        >
          <Plus size={17} />
          {collapsed ? null : t.newEntry}
        </Link>

        <div className={cn("flex items-center gap-2 border-t-2 border-border pt-3", collapsed ? "flex-col" : "w-full")}>
          <span
            aria-hidden="true"
            className="grid size-8 shrink-0 place-items-center rounded-sm border-2 border-border bg-violet font-mono text-xs font-bold text-on-accent"
          >
            {username.slice(0, 1).toUpperCase()}
          </span>
          <span className={cn("min-w-0 flex-1 truncate text-[13px] font-semibold", collapsed && "sr-only")}>
            {username}
          </span>
          <Button variant="ghost" size="icon-sm" onClick={() => void logout()} aria-label={t.logout} title={t.logout}>
            <LogOut size={16} />
          </Button>
        </div>
      </div>
    </div>
  );
}

function SidebarLink({
  item,
  label,
  current,
  collapsed,
  onNavigate,
}: {
  item: NavItem;
  label: string;
  current: boolean;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const Icon = item.icon;
  return (
    <Link
      to={item.href}
      onClick={onNavigate}
      aria-current={current ? "page" : undefined}
      title={collapsed ? label : undefined}
      className={cn(
        "flex h-11 shrink-0 items-center gap-3 rounded-md border-2 text-[13.5px] font-semibold transition-colors",
        collapsed ? "w-11 justify-center" : "px-1.5",
        current
          ? "border-border bg-ink text-paper shadow-hard-sm"
          : "border-transparent text-ink-soft hover:border-border hover:bg-surface hover:text-ink",
      )}
    >
      <IconTile tone={item.tone} size="sm">
        <Icon />
      </IconTile>
      <span className={cn("truncate", collapsed && "sr-only")}>{label}</span>
    </Link>
  );
}
