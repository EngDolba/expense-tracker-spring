import {
  Building2,
  Dumbbell,
  FileSpreadsheet,
  FolderTree,
  Landmark,
  LayoutDashboard,
  ReceiptText,
  type LucideIcon,
} from "lucide-react";
import type { Tone } from "@/components/ui/tone";

export type NavItem = {
  href: string;
  icon: LucideIcon;
  /** The key of the page's name in the shared copy. */
  page: "dashboard" | "expenses" | "obligations" | "accounts" | "categories" | "imports" | "fitness";
  tone: Tone;
};

export type NavSection = { id: "finance" | "training"; items: NavItem[] };

/** The app's sections, in sidebar order. The command menu searches the same list. */
export const navSections: NavSection[] = [
  {
    id: "finance",
    items: [
      { href: "/dashboard", icon: LayoutDashboard, page: "dashboard", tone: "yellow" },
      { href: "/expenses", icon: ReceiptText, page: "expenses", tone: "coral" },
      { href: "/obligations", icon: Building2, page: "obligations", tone: "violet" },
      { href: "/accounts", icon: Landmark, page: "accounts", tone: "sky" },
      { href: "/categories", icon: FolderTree, page: "categories", tone: "pink" },
      { href: "/imports", icon: FileSpreadsheet, page: "imports", tone: "mint" },
    ],
  },
  {
    id: "training",
    items: [{ href: "/fitness", icon: Dumbbell, page: "fitness", tone: "yellow" }],
  },
];

export const navItems: NavItem[] = navSections.flatMap((section) => section.items);

/** Nested routes (/fitness/workouts/:id) still belong to their section. */
export function isCurrentPath(pathname: string, href: string) {
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function currentNavItem(pathname: string) {
  return navItems.find((item) => isCurrentPath(pathname, item.href));
}
