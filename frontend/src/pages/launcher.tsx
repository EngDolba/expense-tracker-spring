import { ArrowRight } from "lucide-react";
import { useId } from "react";
import { Link } from "react-router";
import type { AppModule } from "@/app-module";
import { IconTile } from "@/components/ui/icon-tile";
import { PageHeader } from "@/components/ui/page-header";
import { toneFill } from "@/components/ui/tone";
import { defineCopy, useCopy, useLocale } from "@/lib/i18n";
import { useTitle } from "@/lib/use-title";
import { cn } from "@/lib/utils";
import { modules } from "@/modules";

const launcherCopy = defineCopy({
  ka: {
    eyebrow: "მოდულები",
    title: "აირჩიეთ მოდული",
    description: "ფინანსები და ვარჯიში ერთმანეთისგან ცალკეა: თითოეულს თავისი გვერდები და თავისი მენიუ აქვს.",
    pageCount: (count: number) => `${count} გვერდი`,
  },
  en: {
    eyebrow: "Modules",
    title: "Choose a module",
    description: "Finance and fitness are kept apart: each has its own pages and its own menu.",
    pageCount: (count: number) => `${count} pages`,
  },
});

/** The signed-in home: one tile per module. Opening one shows that module and nothing else. */
export default function LauncherPage() {
  const t = useCopy(launcherCopy);
  useTitle(t.title);

  return (
    <>
      <PageHeader eyebrow={t.eyebrow} title={t.title} description={t.description} />
      <ul className="grid grid-cols-1 gap-6 md:grid-cols-2">
        {modules.map((module) => (
          <li key={module.id} className="min-w-0">
            <ModuleTile module={module} pageCount={t.pageCount(module.nav.length)} />
          </li>
        ))}
      </ul>
    </>
  );
}

function ModuleTile({ module, pageCount }: { module: AppModule; pageCount: string }) {
  const locale = useLocale();
  const id = useId();
  const Icon = module.icon;

  return (
    <Link
      to={module.basePath}
      aria-labelledby={`${id}-name`}
      aria-describedby={`${id}-description`}
      data-testid="module-tile"
      className="pressable group flex h-full flex-col overflow-hidden rounded-lg border-2 border-border bg-surface"
    >
      <div className={cn("flex items-center justify-between border-b-2 border-border bg-stripes px-6 py-5", toneFill[module.tone])}>
        <IconTile tone="neutral" size="lg">
          <Icon />
        </IconTile>
        <span className="font-mono text-[11px] font-semibold caps">{pageCount}</span>
      </div>
      <div className="flex flex-1 flex-col gap-4 p-6 max-sm:p-5">
        <div className="flex items-start justify-between gap-4">
          <h2 id={`${id}-name`} className="heading-display text-[clamp(2rem,4vw,2.75rem)]">
            {module.name[locale]}
          </h2>
          <ArrowRight
            size={22}
            aria-hidden="true"
            className="mt-1 shrink-0 transition-transform duration-150 group-hover:translate-x-1"
          />
        </div>
        <p id={`${id}-description`} className="max-w-md text-[14px] leading-relaxed text-ink-soft text-pretty">
          {module.description[locale]}
        </p>
        <ul className="mt-auto flex flex-wrap gap-2 pt-2" aria-hidden="true">
          {module.nav.map((item) => (
            <li
              key={item.path}
              className="rounded-full border-2 border-border bg-surface-sunk px-2.5 py-0.5 font-mono text-[10.5px] font-semibold caps"
            >
              {item.label[locale]}
            </li>
          ))}
        </ul>
      </div>
    </Link>
  );
}
