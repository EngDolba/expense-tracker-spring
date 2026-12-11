// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { safeNext } from "@/lib/actions/auth";

describe("safeNext", () => {
  it("keeps a path on this site", () => {
    expect(safeNext("/finance/expenses?month=2026-12#top")).toBe("/finance/expenses?month=2026-12#top");
    expect(safeNext("/")).toBe("/");
  });

  it("falls back to the launcher without a path", () => {
    for (const next of [null, undefined, ""]) expect(safeNext(next)).toBe("/");
  });

  it("never leaves the site, however the address is spelled", () => {
    const offSite = [
      "//evil.example",
      "/\\evil.example",
      "/\t/evil.example",
      "/\n/evil.example",
      "\\\\evil.example",
      "https://evil.example/",
      "javascript:alert(1)",
      "// not a host",
    ];
    for (const next of offSite) expect(safeNext(next), JSON.stringify(next)).toBe("/");
  });
});
