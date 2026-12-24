import "@testing-library/jest-dom/vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { COLOR_PALETTE, PROJECT_COLORS } from "@/lib/constants/color-palette";
import { PROJECT_ICON_NAMES } from "@/lib/constants/node-icons";
import { hexToHsl } from "@/lib/utils/color";
import { ProjectIcon } from "./project-icons";

afterEach(cleanup);

const svg = (name: string, color?: string) => render(<ProjectIcon color={color} name={name} />).container.querySelector("svg")!;

describe("ProjectIcon", () => {
  it("draws each of the 38 names in its own way, each but the pencil with a face in the project's colour", () => {
    const drawings = PROJECT_ICON_NAMES.map((name) => svg(name));
    expect(new Set(drawings.map((drawing) => drawing.innerHTML)).size).toBe(38);
    // The board's pencil is paper and dark only.
    expect(PROJECT_ICON_NAMES.filter((_, i) => drawings[i].querySelector('[data-face="color"]') === null)).toEqual(["PenLine"]);
  });

  it.each(["Palette", "", "unknown", "constructor", "toString"])("draws Folder for %j", (name) => {
    expect(svg(name).innerHTML).toBe(svg("Folder").innerHTML);
  });

  it("carries the number of its colour, and none without a colour", () => {
    expect(svg("Star", PROJECT_COLORS[6])).toHaveAttribute("data-c", "7");
    expect(svg("Star", "hsl(0, 0%, 50%)")).toHaveAttribute("data-c");
    expect(svg("Star")).not.toHaveAttribute("data-c");
  });

  it("holds no colour of its own and says nothing to a screen reader", () => {
    for (const name of PROJECT_ICON_NAMES) {
      const drawing = svg(name);
      expect(drawing).toHaveAttribute("aria-hidden", "true");
      expect(drawing.innerHTML, name).not.toMatch(/#[0-9a-f]{3}|(fill|stroke)="/i);
    }
  });
});

describe("the colour tokens", () => {
  const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
  const parts = readFileSync(join(process.cwd(), "src/app/parts.css"), "utf8");

  it.each(COLOR_PALETTE.map((hex, index) => [index + 1, hex] as const))("--node-color-%i is %s, and its number paints it", (number, hex) => {
    const [, channels] = css.match(new RegExp(`--node-color-${number}: ([^;]+); /\\* ${hex} \\*/`)) ?? [];
    const stored = hexToHsl(hex).match(/\d+/g)!.map(Number);
    channels.split(" ").forEach((channel, i) => expect(Math.abs(parseFloat(channel) - stored[i])).toBeLessThanOrEqual(0.6));
    expect(parts).toContain(`[data-c="${number}"] {\n    --project-color: hsl(var(--node-color-${number}));`);
  });
});
