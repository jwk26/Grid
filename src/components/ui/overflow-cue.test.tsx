import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { ScrollWithCue } from "./overflow-cue";

beforeEach(() => void vi.stubGlobal("ResizeObserver", class { observe() {} disconnect() {} }));
afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

/** jsdom has no layout: the box is 100 high, its content `height`, and `drawn` is what the browser would scroll. */
function scrolled({ height, drawn, to = 0, padding = 0 }: { height: number; drawn: number; to?: number; padding?: number }) {
  const { container } = render(<ScrollWithCue>rows</ScrollWithCue>);
  const viewport = container.querySelector<HTMLElement>('[data-slot="scroll-viewport"]')!;
  Object.defineProperty(viewport, "clientHeight", { value: 100 });
  Object.defineProperty(viewport, "scrollHeight", { value: drawn });
  Object.defineProperty(viewport.firstElementChild, "offsetHeight", { value: height });
  // Both stand 50 down in the part, the content under the padding of its box.
  Object.defineProperty(viewport, "offsetTop", { value: 50 });
  Object.defineProperty(viewport.firstElementChild, "offsetTop", { value: 50 + padding });
  viewport.style.paddingBottom = `${padding}px`;
  viewport.scrollTop = to;
  fireEvent.scroll(viewport);
  return container.querySelector('[data-slot="more-cue"]');
}

it("says that more lies below until the end is reached", () => {
  expect(scrolled({ height: 180, drawn: 180 })).toBeInTheDocument();
  cleanup();
  expect(scrolled({ height: 180, drawn: 180, to: 80 })).toBeNull();
});

it("counts the padding above and below the content", () => {
  expect(scrolled({ height: 100, drawn: 140, padding: 20, to: 35 })).toBeInTheDocument();
  cleanup();
  expect(scrolled({ height: 100, drawn: 140, padding: 20, to: 40 })).toBeNull();
});

it("does not count a row that slides below the end", () => {
  expect(scrolled({ height: 100, drawn: 179 })).toBeNull();
});
