// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useImportDetail } from "@/modules/finance/queries";

afterEach(() => vi.unstubAllGlobals());

describe("useImportDetail", () => {
  it("keeps a route id inside its own path segment", async () => {
    const fetch = vi.fn(async () => new Response("null"));
    vi.stubGlobal("fetch", fetch);
    const client = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    renderHook(() => useImportDetail("../dashboard"), { wrapper });

    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/imports/..%2Fdashboard", expect.anything()));
  });
});
