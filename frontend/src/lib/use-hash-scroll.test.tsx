// @vitest-environment jsdom
import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useHashScroll } from "@/lib/use-hash-scroll";

const scrollIntoView = vi.fn();

function Page() {
  useHashScroll();
  return <h2 id="résumé">Section</h2>;
}

function renderAt(url: string) {
  render(
    <MemoryRouter initialEntries={[url]}>
      <Page />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  scrollIntoView.mockClear();
  Element.prototype.scrollIntoView = scrollIntoView;
});
afterEach(cleanup);

describe("useHashScroll", () => {
  it("scrolls to the element a percent-encoded hash names", () => {
    renderAt("/finance#r%C3%A9sum%C3%A9");
    expect(scrollIntoView).toHaveBeenCalledTimes(1);
  });

  it("ignores a hash that is not valid percent-encoding instead of crashing the page", () => {
    renderAt("/finance#%");
    expect(screen.getByText("Section")).toBeInTheDocument();
    expect(scrollIntoView).not.toHaveBeenCalled();
  });
});
