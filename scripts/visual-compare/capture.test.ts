import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { captureInPage, SLOT_VALUES } from "./capture.mjs";

// jsdom lays nothing out, so each element's rectangle comes from its `data-box="x,y,w,h"`.
const original = Element.prototype.getBoundingClientRect;
beforeEach(() => {
  Element.prototype.getBoundingClientRect = function rect(this: Element) {
    const [x, y, width, height] = (this.getAttribute("data-box") ?? "0,0,0,0").split(",").map(Number);
    return { x, y, left: x, top: y, width, height, right: x + width, bottom: y + height, toJSON: () => ({}) } as DOMRect;
  };
});
afterEach(() => {
  Element.prototype.getBoundingClientRect = original;
  document.body.innerHTML = "";
});

type Spec = Record<string, unknown>;
type Out = {
  elements: { name: string; key: string; text: string; box: { x: number; y: number; width: number; height: number }; cell: number[] | null; styles: Record<string, string> }[];
  empty: string[];
};
const run = (spec: Spec): Out =>
  captureInPage({ stage: null, scope: null, origin: null, slots: null, properties: ["color", "fill"], ...spec }) as unknown as Out;

describe("captureInPage", () => {
  it("measures a child from its parent element and the rest from the origin", () => {
    document.body.innerHTML = `
      <div class="win" data-box="600,300,400,300">
        <div class="card" data-box="640,340,100,100"><span class="t" data-box="650,380,60,20">사이트 개편</span></div>
      </div>`;
    const out = run({
      origin: ".win",
      entries: [
        { name: "card", kind: "item", selector: ".card", key: "text:.t" },
        { name: "title", kind: "chrome", parent: "card", selector: ".t", compareText: true },
      ],
    });
    expect(out.elements.map((e) => [e.name, e.key, e.box.x, e.box.y])).toEqual([
      ["card", "사이트 개편", 40, 40],
      ["title", "사이트 개편", 10, 40],
    ]);
    expect(out.elements[1].text).toBe("사이트 개편");
  });

  it("measures each top-level element from itself with origin self (a part against a catalog specimen)", () => {
    document.body.innerHTML = `
      <div class="spec" data-box="300,500,120,60"><button class="b" data-box="324,520,80,36"><span class="i" data-box="340,530,16,16"></span></button></div>`;
    const out = run({
      origin: "self",
      entries: [
        { name: "button", kind: "chrome", selector: ".b", key: "fixed" },
        { name: "icon", kind: "chrome", parent: "button", selector: ".i", key: "fixed" },
      ],
    });
    expect(out.elements.map((e) => [e.name, e.box.x, e.box.y, e.box.width])).toEqual([
      ["button", 0, 0, 80],
      ["icon", 16, 10, 16],
    ]);
  });

  it("takes the first cell a card covers from its top-left edge (a two-cell card)", () => {
    document.body.innerHTML = `
      <div class="grid" data-box="0,0,1800,900">
        <div class="bit" data-box="900,100,200,100"><b class="t">접근성 점검</b></div>
      </div>`;
    const out = run({
      entries: [{ name: "bit", kind: "item", selector: ".bit", key: "text:.t", cell: { grid: ".grid", cols: 18, rows: 9 } }],
    });
    expect(out.elements[0].cell).toEqual([9, 1]);
  });

  it("reads a main cell from the closest data-position", () => {
    document.body.innerHTML = `<div data-position="5,2" data-box="0,0,100,100"><button class="n" aria-label="A" data-box="5,5,80,80"></button></div>`;
    const out = run({
      entries: [{ name: "n", kind: "item", selector: ".n", key: "attr:aria-label", cell: { closestAttr: "data-position" } }],
    });
    expect(out.elements[0].cell).toEqual([5, 2]);
  });

  it("keys slots by their short text, skips elements a map entry took, and names empty entries", () => {
    document.body.innerHTML = `
      <button data-part="button" data-box="0,0,40,20">취소</button>
      <button data-part="button" data-box="50,0,40,20">확인</button>
      <div data-surface="dialog" class="dlg" data-box="0,40,300,200"><p>long text that is not a label at all, too long</p></div>
      <div data-part="sys" data-box="0,300,40,40">x</div>`;
    const out = run({
      slots: SLOT_VALUES,
      entries: [
        { name: "dialog", kind: "chrome", selector: ".dlg", key: "fixed" },
        { name: "missing", kind: "chrome", selector: ".nothing", key: "fixed" },
        { name: "missing-child", kind: "chrome", parent: "missing", selector: ".x" },
      ],
    });
    expect(out.elements.map((e) => `${e.name}|${e.key}`)).toEqual(["dialog|", "slot part=button|취소", "slot part=button|확인"]);
    expect(out.empty).toEqual(["missing"]);
  });

  it("reads fill only on SVG elements", () => {
    document.body.innerHTML = `<div class="a" data-box="0,0,10,10"></div><svg class="s" data-box="0,0,10,10"></svg>`;
    const out = run({
      entries: [
        { name: "a", kind: "chrome", selector: ".a", key: "fixed" },
        { name: "s", kind: "chrome", selector: ".s", key: "fixed" },
      ],
    });
    expect(Object.keys(out.elements[0].styles)).toEqual(["color"]);
    expect(Object.keys(out.elements[1].styles)).toEqual(["color", "fill"]);
  });
});
