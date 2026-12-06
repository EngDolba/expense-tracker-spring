import "@fontsource-variable/archivo/wdth.css";
import "@fontsource-variable/noto-sans-georgian";
import "@fontsource-variable/jetbrains-mono";
import "@/styles/globals.css";

import { QueryClientProvider } from "@tanstack/react-query";
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
// The react-router/dom provider hands ReactDOM.flushSync to the router; without
// it the `flushSync: true` in router.tsx is ignored and the old page lingers
// under the new URL until the navigation's transition finishes.
import { RouterProvider } from "react-router/dom";
import { getLocale } from "@/lib/i18n";
import { queryClient } from "@/lib/query-client";
import { router } from "@/router";

document.documentElement.lang = getLocale();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  </StrictMode>,
);
