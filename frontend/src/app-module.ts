import type { LucideIcon } from "lucide-react";
import type { RouteObject } from "react-router";
import type { Tone } from "@/components/ui/tone";
import type { Locale } from "@/lib/i18n";

/** A text in both app languages. */
export type Bilingual = Record<Locale, string>;

/** One page in a module's sidebar. */
export type ModuleNavItem = {
  /** Absolute path. The first item is the module's home and equals its base path. */
  path: string;
  label: Bilingual;
  icon: LucideIcon;
  tone: Tone;
};

/**
 * A self-contained area of the app, such as finance or fitness. The launcher
 * shows one tile per module; inside a module the sidebar lists only its own
 * pages. Modules never import one another: they meet only in the registry
 * (`@/modules`), which the router and the app shell read.
 */
export type AppModule = {
  id: string;
  basePath: `/${string}`;
  name: Bilingual;
  /** One sentence for the launcher tile. */
  description: Bilingual;
  icon: LucideIcon;
  tone: Tone;
  nav: ModuleNavItem[];
  /** The sidebar's main button, e.g. "New entry". */
  primaryAction: { label: Bilingual; href: string; icon: LucideIcon };
  /** Relative to `basePath`; the index route is the module's home. */
  routes: RouteObject[];
  /** Top-level routes kept so links from before the module existed still work. */
  legacyRoutes?: RouteObject[];
};

/** True for the path itself and anything below it: /finance/imports/7 is within /finance/imports. */
export function isWithin(pathname: string, path: string) {
  return pathname === path || pathname.startsWith(`${path}/`);
}

/**
 * The nav item a path belongs to: the most specific one, so /finance/expenses
 * is Expenses rather than the module home, and the workout runner under
 * /fitness/workouts belongs to the fitness home.
 */
export function currentNavItem(module: AppModule, pathname: string) {
  return module.nav
    .filter((item) => isWithin(pathname, item.path))
    .sort((a, b) => b.path.length - a.path.length)[0];
}
