// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, describe, expect, it } from "vitest";
import { setLocale } from "@/lib/i18n";
import { modules } from "@/modules";
import LauncherPage from "@/pages/launcher";

afterEach(cleanup);

describe("launcher", () => {
  it("shows one tile per module, each opening that module's home", () => {
    setLocale("en");
    render(
      <MemoryRouter>
        <LauncherPage />
      </MemoryRouter>,
    );

    const tiles = screen.getAllByTestId("module-tile");
    expect(tiles).toHaveLength(modules.length);
    for (const module of modules) {
      const tile = screen.getByRole("link", { name: module.name.en });
      expect(tile).toHaveAttribute("href", module.basePath);
      expect(tile).toHaveAccessibleDescription(module.description.en);
    }
  });
});
