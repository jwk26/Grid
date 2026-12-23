import { describe, expect, it } from "vitest";
import { COLOR_PALETTE } from "@/lib/constants/color-palette";
import { hexToHsl } from "./color";
import { nextProjectColor } from "./default-project-look";

const colour = (index: number) => hexToHsl(COLOR_PALETTE[index]);
const node = (createdAt: number, color: string, systemRole: "inbox" | null = null, id = `n${createdAt}`) => ({ id, createdAt, color, systemRole });

describe("nextProjectColor", () => {
  it("starts with the first colour", () => expect(nextProjectColor([])).toBe(colour(0)));

  it("takes the colour after the most recently created Node's, whatever the order", () => {
    expect(nextProjectColor([node(3, colour(4)), node(1, colour(0)), node(2, colour(8))])).toBe(colour(5));
  });

  it("wraps around", () => expect(nextProjectColor([node(1, colour(COLOR_PALETTE.length - 1))])).toBe(colour(0)));

  it("leaves system Nodes out", () => {
    expect(nextProjectColor([node(9, colour(6), "inbox")])).toBe(colour(0));
    expect(nextProjectColor([node(1, colour(2)), node(9, colour(6), "inbox")])).toBe(colour(3));
  });

  it("starts over after a colour outside the palette", () => {
    expect(nextProjectColor([node(1, colour(2)), node(2, "hsl(1, 2%, 3%)")])).toBe(colour(0));
  });

  it("settles equal times by id", () => {
    const a = node(1, colour(1), null, "a");
    const b = node(1, colour(5), null, "b");
    expect(nextProjectColor([a, b])).toBe(nextProjectColor([b, a]));
  });
});
