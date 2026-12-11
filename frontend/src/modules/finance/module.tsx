import {
  Building2,
  ChartColumn,
  FileSpreadsheet,
  FolderTree,
  Landmark,
  LayoutDashboard,
  Plus,
  ReceiptText,
  Wallet,
} from "lucide-react";
import { Navigate } from "react-router";
import type { AppModule } from "@/app-module";
import { MovedUnder } from "@/components/layout/moved-under";
import { bothLanguages } from "@/modules/finance/copy";
import AccountsPage from "@/modules/finance/pages/accounts";
import CategoriesPage from "@/modules/finance/pages/categories";
import DashboardPage from "@/modules/finance/pages/dashboard";
import ExpensesPage from "@/modules/finance/pages/expenses";
import ImportsPage from "@/modules/finance/pages/imports";
import ImportDetailPage from "@/modules/finance/pages/imports/detail";
import ObligationsPage from "@/modules/finance/pages/obligations";
import ReportsPage from "@/modules/finance/pages/reports";
import { financePaths } from "@/modules/finance/paths";

/** Expenses and income, obligations and accounts: three registers that never post into one another. */
export const financeModule: AppModule = {
  id: "finance",
  basePath: financePaths.home,
  name: { ka: "ფინანსები", en: "Finance" },
  description: {
    ka: "ხარჯები და შემოსავალი, ვალდებულებები და ანგარიშები სამ დამოუკიდებელ რეესტრად, Excel-ის იმპორტით.",
    en: "Expenses and income, obligations and accounts as three separate registers, with Excel import.",
  },
  icon: Wallet,
  tone: "mint",
  nav: [
    { path: financePaths.home, label: bothLanguages("dashboard"), icon: LayoutDashboard, tone: "yellow" },
    { path: financePaths.expenses, label: bothLanguages("expenses"), icon: ReceiptText, tone: "coral" },
    { path: financePaths.reports, label: bothLanguages("reports"), icon: ChartColumn, tone: "sky" },
    { path: financePaths.obligations, label: bothLanguages("obligations"), icon: Building2, tone: "violet" },
    { path: financePaths.accounts, label: bothLanguages("accounts"), icon: Landmark, tone: "sky" },
    { path: financePaths.categories, label: bothLanguages("categories"), icon: FolderTree, tone: "pink" },
    { path: financePaths.imports, label: bothLanguages("imports"), icon: FileSpreadsheet, tone: "mint" },
  ],
  primaryAction: { label: bothLanguages("newEntry"), href: financePaths.newEntry, icon: Plus },
  routes: [
    { index: true, element: <DashboardPage /> },
    { path: "expenses", element: <ExpensesPage /> },
    { path: "reports", element: <ReportsPage /> },
    { path: "obligations", element: <ObligationsPage /> },
    { path: "accounts", element: <AccountsPage /> },
    { path: "categories", element: <CategoriesPage /> },
    { path: "imports", element: <ImportsPage /> },
    { path: "imports/:id", element: <ImportDetailPage /> },
  ],
  // These pages lived at the top level before the app had modules.
  legacyRoutes: [
    { path: "dashboard", element: <Navigate to={financePaths.home} replace /> },
    ...["expenses", "obligations", "accounts", "categories", "imports"].map((page) => ({
      path: `${page}/*`,
      element: <MovedUnder base={financePaths.home} />,
    })),
  ],
};
