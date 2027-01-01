import { readFileSync } from "node:fs";
import { expect, it } from "vitest";
import { RAIL_MENU_GAP } from "./rail-edge";

it("starts the rail's menus on the first line of the Grid: the left of its frame's padding", () => {
  const css = readFileSync("src/app/globals.css", "utf8");
  const [, left] = /--grid-frame-padding: (?:\S+ ){3}(\S+);/.exec(css) ?? [];
  expect(left).toBe(`${RAIL_MENU_GAP}px`);
});
