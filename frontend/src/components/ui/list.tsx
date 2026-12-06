import type { ReactNode } from "react";

/** A row of a plain list inside a card: optional leading icon, a bold title over a quiet detail, trailing actions. */
export function ListItem({
  leading,
  title,
  detail,
  trailing,
}: {
  leading?: ReactNode;
  title: ReactNode;
  detail: ReactNode;
  trailing?: ReactNode;
}) {
  return (
    <li className="flex items-center gap-3 border-b border-line py-3 last:border-b-0">
      {leading}
      <div className="min-w-0 flex-1">
        <strong className="font-semibold">{title}</strong>
        <p className="truncate text-xs text-ink-soft">{detail}</p>
      </div>
      {trailing}
    </li>
  );
}
