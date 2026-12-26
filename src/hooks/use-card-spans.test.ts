import { act, cleanup, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { GRID_COLS } from "@/lib/constants";
import { useCardSpans } from "./use-card-spans";

// jsdom lays nothing out: every width comes from `data-w`, and `scale` stands for a card that grows in.
let scale = 1;
let reads = 0;
let resized = () => {};
const fonts = new EventTarget();
const widthOf = (element: Element | null) => Number((element as HTMLElement | null)?.dataset?.w ?? 0) * scale;

beforeEach(() => {
  scale = 1;
  reads = 0;
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    return { width: widthOf(this) } as DOMRect;
  });
  Range.prototype.getBoundingClientRect = function (this: Range) {
    reads += 1;
    return { width: widthOf(this.startContainer as Element) } as DOMRect;
  };
  vi.stubGlobal("ResizeObserver", class {
    constructor(callback: () => void) { resized = callback; }
    observe() {}
    disconnect() { resized = () => {}; }
  });
  Object.defineProperty(document, "fonts", { value: fonts, configurable: true });
});
afterEach(() => {
  cleanup();
  document.body.replaceChildren();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  Reflect.deleteProperty(document, "fonts");
  Reflect.deleteProperty(Range.prototype, "getBoundingClientRect");
});

const TOKENS =
  "--task-margin:9px;--task-padding-left:11px;--task-padding-right:13px;--task-check-size:20px;--task-gap:11px;--task-mark-gap:6px;--task-one-mark-gap:4px;--task-one-margin:4px;--task-one-padding:6px;--task-one-gap:6px;--more-inset:3px;--more-size:24px";
const card = (id: string, title: number, marks: number[] = []) => `
  <div data-item-id="${id}"><div data-slot="task-card" data-w="80" style="width:80px;${TOKENS}">
    <p data-triage-role="explorer-card-title" data-w="${title}">x</p>
    ${marks.length ? `<span data-slot="task-marks">${marks.map((w) => `<b data-w="${w}"></b>`).join("")}</span>` : ""}
  </div></div>`;

function grid(html: string, cellWidth = 100) {
  const element = document.createElement("div");
  element.innerHTML = html;
  Object.defineProperty(element, "clientWidth", { get: () => cellWidth * GRID_COLS, configurable: true });
  document.body.append(element);
  return element;
}
const open = (element: HTMLElement) => {
  const ref = { current: element };
  return renderHook(({ content }) => useCardSpans(ref, content), { initialProps: { content: "a" } });
};

// The sizes beside the text: wide 9·2 + 2 + 11 + 20 + 11 + 13, in one cell 4·2 + 2 + 6·2, there with 20 + 6 before the title
// and the corner of the `…` after it, 3 + 24 less the padding.
const WIDE = 75;
const AROUND = 22;
const BESIDE = 69;

describe("useCardSpans", () => {
  it("reads before the paint what every card needs, the wider of its title and the marks under it", () => {
    const { result } = open(grid(card("title", 100, [40]) + card("marks", 20, [44, 28]) + card("plain", 60)));
    expect(result.current.cellWidth).toBe(100);
    expect(result.current.needs).toEqual(new Map([
      ["title", { one: BESIDE + 100.5, wide: WIDE + 100.5 }],
      ["marks", { one: AROUND + 76, wide: WIDE + 78 }],
      ["plain", { one: BESIDE + 60.5, wide: WIDE + 60.5 }],
    ]));
  });

  it("reads the size that a card grows to, not the one it is drawn at", () => {
    scale = 0.5;
    const { result } = open(grid(card("new", 100, [44, 28])));
    expect(result.current.needs.get("new")).toEqual({ one: BESIDE + 100.5, wide: WIDE + 100.5 });
  });

  it("reads again when the content, the Grid's size or a font changes, and not when the Grid is only drawn again", () => {
    const element = grid(card("a", 30));
    const { result, rerender } = open(element);
    const before = reads;
    rerender({ content: "a" });
    expect(reads).toBe(before);
    const title = element.querySelector<HTMLElement>("p")!;
    const needsAfter = (width: number, change: () => void) => {
      title.dataset.w = String(width);
      act(change);
      expect(result.current.needs.get("a")?.wide).toBe(WIDE + width + 0.5);
    };
    needsAfter(40, () => rerender({ content: "b" }));
    needsAfter(50, () => resized());
    needsAfter(60, () => void fonts.dispatchEvent(new Event("loadingdone")));
  });

  it("leaves out a card that fades out of an empty cell, whose living copy stands elsewhere", () => {
    const { result } = open(grid(`<div data-grid-stop="a">${card("a", 100)}</div><div data-grid-stop="">${card("a", 30)}</div>`));
    expect(result.current.needs.get("a")?.wide).toBe(WIDE + 100.5);
  });

  it("changes nothing when a reading finds the same", () => {
    const { result } = open(grid(card("a", 30)));
    const { needs } = result.current;
    act(() => resized());
    expect(result.current.needs).toBe(needs);
  });

  it("knows no card on an empty Grid, and hears nothing once it has gone", () => {
    const { result, unmount } = open(grid(""));
    expect(result.current.needs.size).toBe(0);
    unmount();
    const before = reads;
    fonts.dispatchEvent(new Event("loadingdone"));
    expect(reads).toBe(before);
  });
});
