import type { RouteObject } from "react-router";
import { NotFoundPage } from "@/components/layout/page-states";
import { modules } from "@/modules";
import LauncherPage from "@/pages/launcher";
import LoginPage from "@/pages/login";
import { ProtectedLayout } from "@/pages/protected-layout";

/**
 * Every route in the app. The launcher sits at "/", and each module mounts
 * its own routes below its base path, so no page is listed here by hand.
 */
export const appRoutes: RouteObject[] = [
  { path: "/login", element: <LoginPage /> },
  {
    element: <ProtectedLayout />,
    children: [
      { index: true, element: <LauncherPage /> },
      ...modules.map((module) => ({ path: module.basePath.slice(1), children: module.routes })),
      ...modules.flatMap((module) => module.legacyRoutes ?? []),
      { path: "*", element: <NotFoundPage /> },
    ],
  },
];
