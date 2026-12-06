import * as Dialog from "@radix-ui/react-dialog";
import { CornerDownLeft, Search } from "lucide-react";
import { useId, useState, type KeyboardEvent } from "react";
import { useNavigate } from "react-router";
import { layoutCopy } from "@/components/layout/copy";
import { navItems } from "@/components/layout/nav-items";
import { IconTile } from "@/components/ui/icon-tile";
import { Kbd } from "@/components/ui/kbd";
import { sharedCopy, useCopy } from "@/lib/i18n";
import { cn } from "@/lib/utils";

/**
 * Jump to any page from the keyboard (Ctrl/⌘ K). Matches the page name in
 * both languages, so a Georgian page is found by its English name too.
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

function CommandList({ onDone }: { onDone: () => void }) {
  const t = useCopy(layoutCopy);
  const navigate = useNavigate();
  const listId = useId();
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);

  const needle = query.trim().toLowerCase();
  const matches = navItems.filter(
    (item) =>
      !needle ||
      sharedCopy.ka[item.page].toLowerCase().includes(needle) ||
      sharedCopy.en[item.page].toLowerCase().includes(needle),
  );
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
      go(matches[activeIndex].href);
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
      <ul id={listId} role="listbox" className="max-h-[50vh] overflow-y-auto p-2">
        {matches.map((item, index) => {
          const Icon = item.icon;
          const selected = index === activeIndex;
          return (
            <li
              key={item.href}
              id={optionId(index)}
              role="option"
              aria-selected={selected}
              onMouseMove={() => setActive(index)}
              onClick={() => go(item.href)}
              className={cn(
                "flex cursor-pointer items-center gap-3 rounded-md border-2 px-2.5 py-2 text-[14px] font-semibold",
                selected ? "border-border bg-yellow text-on-accent" : "border-transparent",
              )}
            >
              <IconTile tone={item.tone} size="sm">
                <Icon />
              </IconTile>
              <span className="flex-1">{t[item.page]}</span>
              {selected ? <CornerDownLeft size={15} aria-hidden="true" /> : null}
            </li>
          );
        })}
        {!matches.length ? (
          <li className="px-3 py-8 text-center text-[13px] text-ink-soft">{t.noPageMatches}</li>
        ) : null}
      </ul>
    </>
  );
}
