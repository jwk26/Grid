import { describe, expect, it } from "vitest";
import { COLOR_PALETTE, getRandomColor, PROJECT_COLORS } from "@/lib/constants/color-palette";
import { createNodeSchema } from "@/lib/db/schema";
import { hexToHsl } from "./color";
import { projectColorNumber, readHsl } from "./project-color";

describe("the eight project colours", () => {
  it("are the board's, in its order", () => {
    expect(COLOR_PALETTE).toEqual(["#e08a6c", "#6fae7c", "#b79ad0", "#e3c256", "#6aa9c7", "#e39ab4", "#e2a25c", "#9ab868"]);
  });

  it("are stored in the form the write schema takes", () => {
    for (const color of PROJECT_COLORS) expect(createNodeSchema.shape.color.safeParse(color).success, color).toBe(true);
  });

  it("give the dialog's random colour, which is stored as one of the eight", () => {
    for (let i = 0; i < 40; i++) expect(PROJECT_COLORS).toContain(hexToHsl(getRandomColor()));
  });
});

describe("readHsl", () => {
  it.each([
    ["hsl(0, 100%, 50%)", [1, 0, 0]],
    ["hsl(120, 100%, 50%)", [0, 1, 0]],
    ["hsl(480, 100%, 50%)", [0, 1, 0]],
    ["hsl(240,100%,50%)", [0, 0, 1]],
    ["hsl(10, 0%, 100%)", [1, 1, 1]],
  ])("%s", (text, rgb) => {
    readHsl(text)?.forEach((channel, i) => expect(channel).toBeCloseTo(rgb[i], 6));
    expect(readHsl(text)).not.toBeNull();
  });

  it("reads a hue past 360 as the same hue within it", () => {
    expect(readHsl("hsl(364, 60%, 45%)")).toEqual(readHsl("hsl(4, 60%, 45%)"));
  });

  it.each(["", "red", "#3b82f6", "hsl(1, 2, 3)", "hsl(, 2%, 3%)"])("%j is not one", (text) => expect(readHsl(text)).toBeNull());
});

describe("projectColorNumber", () => {
  it("gives each of the eight its own number", () => {
    expect(PROJECT_COLORS.map(projectColorNumber)).toEqual([1, 2, 3, 4, 5, 6, 7, 8]);
  });

  // The palette before Phase 64, which quick add and the dialogs have stored.
  it.each([
    ["#3b82f6", 5], ["#ef4444", 1], ["#22c55e", 2], ["#f59e0b", 7], ["#8b5cf6", 3],
    ["#ec4899", 6], ["#06b6d4", 5], ["#f97316", 1], ["#6366f1", 3], ["#14b8a6", 2],
  ])("the old %s is nearest to %i", (hex, number) => expect(projectColorNumber(hexToHsl(hex))).toBe(number));

  it.each([
    ["the demo's 사이트 개편", "hsl(221, 60%, 45%)", 5],
    ["the demo's hue past 360", "hsl(364, 60%, 45%)", 1],
    ["a promoted task", "hsl(221, 83%, 53%)", 5],
    ["a placed project", "hsl(210, 80%, 55%)", 5],
    ["the demo's 기획, a dark gold", "hsl(50, 60%, 45%)", 4],
    ["the demo's 스페인어, a rose", "hsl(340, 60%, 45%)", 6],
    ["white", "hsl(0, 0%, 100%)", 3],
    ["black", "hsl(0, 0%, 0%)", 5],
    ["a grey", "hsl(240, 4%, 46%)", 5],
  ])("%s", (_, color, number) => expect(projectColorNumber(color)).toBe(number));

  it.each(["", "red", "hsl(1, 2, 3)"])("%j, which cannot be read, is the first", (color) => expect(projectColorNumber(color)).toBe(1));
});
