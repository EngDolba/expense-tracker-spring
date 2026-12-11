// @vitest-environment jsdom
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useActiveWorkout } from "@/modules/fitness/queries";

afterEach(() => vi.unstubAllGlobals());

describe("useActiveWorkout", () => {
  it("keeps a route id inside its own path segment", async () => {
    const fetch = vi.fn(async () => new Response("null"));
    vi.stubGlobal("fetch", fetch);
    const client = new QueryClient();
    const wrapper = ({ children }: { children: ReactNode }) => (
      <QueryClientProvider client={client}>{children}</QueryClientProvider>
    );

    renderHook(() => useActiveWorkout("../../dashboard"), { wrapper });

    await waitFor(() => expect(fetch).toHaveBeenCalledWith("/api/fitness/workouts/..%2F..%2Fdashboard", expect.anything()));
  });
});
