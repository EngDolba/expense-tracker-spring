import { matchRoutes } from "react-router";
import { describe, expect, it } from "vitest";
import { currentNavItem, isWithin } from "@/app-module";
import { moduleForPath, modules } from "@/modules";
import { appRoutes } from "@/routes";

/** The deepest route a path lands on: "*" means nothing else claimed it. */
function landsOn(path: string) {
  return matchRoutes(appRoutes, path)?.at(-1)?.route;
}

describe("module registry", () => {
  it("gives every module its own id and base path", () => {
    expect(new Set(modules.map((module) => module.id)).size).toBe(modules.length);
    expect(new Set(modules.map((module) => module.basePath)).size).toBe(modules.length);
  });

  it.each(modules)("$id: the first nav item is the module home and every item lives inside the module", (module) => {
    expect(module.nav[0].path).toBe(module.basePath);
    for (const item of module.nav) expect(isWithin(item.path, module.basePath)).toBe(true);
    expect(isWithin(module.primaryAction.href.split("#")[0], module.basePath)).toBe(true);
  });

  it.each(modules.flatMap((module) => module.nav.map((item) => [module.id, item.path])))(
    "%s: %s has a page",
    (_id, path) => {
      const route = landsOn(path);
      expect(route).toBeDefined();
      expect(route?.path).not.toBe("*");
    },
  );

  it("finds the module of any path below it, and none outside", () => {
    expect(moduleForPath("/finance")?.id).toBe("finance");
    expect(moduleForPath("/finance/imports/42")?.id).toBe("finance");
    expect(moduleForPath("/fitness/workouts/7")?.id).toBe("fitness");
    expect(moduleForPath("/")).toBeUndefined();
    expect(moduleForPath("/login")).toBeUndefined();
    // A shared prefix is not enough.
    expect(moduleForPath("/fitnessy")).toBeUndefined();
  });

  it("highlights the most specific nav item, falling back to the module home", () => {
    const [finance] = modules;
    expect(currentNavItem(finance, "/finance")?.path).toBe("/finance");
    expect(currentNavItem(finance, "/finance/imports/42")?.path).toBe("/finance/imports");
    const fitness = modules.find((module) => module.id === "fitness")!;
    expect(currentNavItem(fitness, "/fitness/workouts/7")?.path).toBe("/fitness");
  });

  it("keeps the finance pages' old top-level addresses working", () => {
    for (const path of ["/dashboard", "/expenses", "/obligations", "/accounts", "/categories", "/imports", "/imports/42"]) {
      expect(landsOn(path)?.path, path).not.toBe("*");
    }
    expect(landsOn("/no-such-page")?.path).toBe("*");
  });
});
