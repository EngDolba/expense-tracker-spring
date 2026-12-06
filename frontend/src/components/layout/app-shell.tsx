import * as Dialog from "@radix-ui/react-dialog";
import { useEffect, useState, type ReactNode } from "react";
import { CommandMenu } from "@/components/layout/command-menu";
import { SidebarContent } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";
import { useLocale } from "@/lib/i18n";
import { useStoredState } from "@/lib/use-stored-state";
import { cn } from "@/lib/utils";

/**
 * The frame around every signed-in page: sidebar on large screens (a drawer
 * below that), a top bar, and the Ctrl/⌘ K page search.
 */
export function AppShell({ username, children }: { username: string; children: ReactNode }) {
  const locale = useLocale();
  const [collapsed, setCollapsed] = useStoredState<boolean>("ledger-sidebar-collapsed", false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen((open) => !open);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const openSearch = () => {
    setMenuOpen(false);
    setSearchOpen(true);
  };

  return (
    <div className="flex min-h-dvh" lang={locale}>
      <aside
        className={cn(
          "sticky top-0 hidden h-dvh shrink-0 border-r-2 border-border bg-paper transition-[width] duration-200 lg:block",
          collapsed ? "w-[76px]" : "w-[252px]",
        )}
      >
        <SidebarContent
          username={username}
          collapsed={collapsed}
          onToggleCollapsed={() => setCollapsed(!collapsed)}
          onOpenSearch={openSearch}
        />
      </aside>

      <Dialog.Root open={menuOpen} onOpenChange={setMenuOpen}>
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/30 lg:hidden" />
          <Dialog.Content
            aria-describedby={undefined}
            lang={locale}
            className="fixed inset-y-0 left-0 z-50 w-[min(288px,85vw)] border-r-2 border-border bg-paper shadow-hard-xl lg:hidden"
          >
            <Dialog.Title className="sr-only">Navigation</Dialog.Title>
            <SidebarContent
              username={username}
              onOpenSearch={openSearch}
              onNavigate={() => setMenuOpen(false)}
            />
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar username={username} onOpenMenu={() => setMenuOpen(true)} />
        <main className="mx-auto w-full max-w-[1480px] flex-1 px-4 pb-20 pt-8 md:px-8 md:pt-10">{children}</main>
      </div>

      <CommandMenu open={searchOpen} onOpenChange={setSearchOpen} />
    </div>
  );
}
