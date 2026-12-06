import { Plus } from "lucide-react";
import type { ReactNode } from "react";
import { buttonStyles } from "@/components/ui/button";

/**
 * The top of every page: a small status line, the big headline, one sentence
 * of context, and the page's main actions.
 */
export function PageHeader({
  eyebrow,
  badge,
  title,
  description,
  actions,
}: {
  eyebrow?: string;
  /** A highlighted pill beside the eyebrow, e.g. a count. */
  badge?: ReactNode;
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <header className="mb-8 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
      <div className="min-w-0">
        {eyebrow || badge ? (
          <div className="mb-4 flex flex-wrap items-center gap-3">
            {eyebrow ? (
              <p className="flex items-center gap-2 font-mono text-[11px] font-semibold caps text-ink-soft">
                <span aria-hidden="true" className="size-2.5 rounded-full border-2 border-border bg-mint" />
                {eyebrow}
              </p>
            ) : null}
            {badge ? (
              <span className="rounded-full border-2 border-border bg-yellow px-2.5 py-0.5 font-mono text-[11px] font-semibold text-on-accent caps">
                {badge}
              </span>
            ) : null}
          </div>
        ) : null}
        <h1 className="heading-display break-words text-[clamp(2.4rem,5.4vw,4.25rem)]">{title}</h1>
        {description ? (
          <p className="mt-4 max-w-2xl text-[15px] leading-relaxed text-ink-soft text-pretty">{description}</p>
        ) : null}
      </div>
      {actions ? <div className="flex shrink-0 flex-wrap items-center gap-3">{actions}</div> : null}
    </header>
  );
}

/** The header's main action: jumps to the form that adds a record further down the page. */
export function NewItemLink({ href, children }: { href: `#${string}`; children: ReactNode }) {
  return (
    <a href={href} className={buttonStyles({ variant: "primary", size: "lg" })}>
      <Plus size={18} />
      {children}
    </a>
  );
}
