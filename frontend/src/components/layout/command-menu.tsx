import * as Dialog from "@radix-ui/react-dialog";
import { CornerDownLeft, Search } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router";
import type { AppModule, ModuleNavItem } from "@/app-module";
import { layoutCopy } from "@/components/layout/copy";
import { IconTile } from "@/components/ui/icon-tile";
import { Kbd } from "@/components/ui/kbd";
import { useCopy, useLocale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { modules } from "@/modules";

/**
 * Jump to any page of any module from the keyboard (Ctrl/⌘ K). Matches page
 * and module names in both languages, so a Georgian page is found by its
 * English name too, and "finance" lists every finance page.
 */
export function CommandMenu({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/30" />
        <Dialog.Content
          aria-describedby={undefined}
          className="fixed left-1/2 top-[14vh] z-50 w-[min(560px,calc(100vw-2rem))] -translate-x-1/2 overflow-hidden rounded-lg border-2 border-border bg-surface shadow-hard-xl"
        >
          <Dialog.Title className="sr-only">Search pages</Dialog.Title>
          {/* Mounted only while open, so every opening starts from an empty query. */}
          <CommandList onDone={() => onOpenChange(false)} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

type Match = { module: AppModule; item: ModuleNavItem };

function matchesQuery(needle: string, ...texts: Array<Record<string, string>>) {
  return texts.some((text) => Object.values(text).some((value) => value.toLowerCase().includes(needle)));
}

function CommandList({ onDone }: { onDone: () => void }) {
  const t = useCopy(layoutCopy);
  const locale = useLocale();
  const navigate = useNavigate();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const needle = query.trim().toLowerCase();
  const groups = modules
    .map((module) => ({
      module,
      items: module.nav.filter((item) => !needle || matchesQuery(needle, item.label, module.name)),
    }))
    .filter((group) => group.items.length);
  // Arrow keys walk the matches in the order they are shown, across groups.
  const matches: Match[] = groups.flatMap(({ module, items }) => items.map((item) => ({ module, item })));
  const activeIndex = Math.min(active, Math.max(matches.length - 1, 0));

  function go(href: string) {
    onDone();
    navigate(href);
  }

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      if (!matches.length) return;
      const step = event.key === "ArrowDown" ? 1 : -1;
      setActive((activeIndex + step + matches.length) % matches.length);
    } else if (event.key === "Enter" && matches[activeIndex]) {
      event.preventDefault();
      go(matches[activeIndex].item.path);
    }
  }

  const optionId = (index: number) => `${listId}-${index}`;

  return (
    <>
      <div className="flex items-center gap-3 border-b-2 border-border px-4">
        <Search size={18} className="shrink-0" />
        <input
          autoFocus
          role="combobox"
          aria-expanded="true"
          aria-controls={listId}
          aria-activedescendant={matches.length ? optionId(activeIndex) : undefined}
          aria-label={t.searchPages}
          placeholder={t.whereTo}
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setActive(0);
          }}
          onKeyDown={handleKeyDown}
          className="h-14 min-w-0 flex-1 bg-transparent text-[15px] outline-none placeholder:text-ink-faint"
        />
        <Kbd>Esc</Kbd>
      </div>
      <div id={listId} role="listbox" aria-label={t.searchPages} className="max-h-[50vh] overflow-y-auto p-2">
        {groups.map(({ module, items }) => (
          <div key={module.id} role="group" aria-labelledby={`${listId}-${module.id}`} className="mb-1 last:mb-0">
            <p
              id={`${listId}-${module.id}`}
              className="px-2.5 pb-1 pt-2 font-mono text-[10.5px] font-semibold caps text-ink-faint"
            >
              {module.name[locale]}
            </p>
            {items.map((item) => {
              const index = matches.findIndex((match) => match.item === item);
              const selected = index === activeIndex;
              const Icon = item.icon;
              return (
                <div
                  key={item.path}
                  id={optionId(index)}
                  role="option"
                  aria-selected={selected}
                  onMouseMove={() => setActive(index)}
                  onClick={() => go(item.path)}
                  className={cn(
                    "flex cursor-pointer items-center gap-3 rounded-md border-2 px-2.5 py-2 text-[14px] font-semibold",
                    selected ? "border-border bg-yellow text-on-accent" : "border-transparent",
                  )}
                >
                  <IconTile tone={item.tone} size="sm">
                    <Icon />
                  </IconTile>
                  <span className="flex-1">{item.label[locale]}</span>
                  {selected ? <CornerDownLeft size={15} aria-hidden="true" /> : null}
                </div>
              );
            })}
          </div>
        ))}
        {!matches.length ? <p className="px-3 py-8 text-center text-[13px] text-ink-soft">{t.noPageMatches}</p> : null}
      </div>
    </>
  );
}
