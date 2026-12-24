import { describe, expect, it } from "vitest";
import { PROJECT_COLORS } from "@/lib/constants/color-palette";
import { nextProjectColor } from "./default-project-look";

const colour = (index: number) => PROJECT_COLORS[index];
const node = (createdAt: number, color: string, systemRole: "inbox" | null = null, id = `n${createdAt}`) => ({ id, createdAt, color, systemRole });

describe("nextProjectColor", () => {
  it("starts with the first colour", () => expect(nextProjectColor([])).toBe(colour(0)));

  it("takes the colour after the most recently created Node's, whatever the order", () => {
    expect(nextProjectColor([node(3, colour(4)), node(1, colour(0)), node(2, colour(6))])).toBe(colour(5));
  });

  it("wraps around", () => expect(nextProjectColor([node(1, colour(PROJECT_COLORS.length - 1))])).toBe(colour(0)));

  it("leaves system Nodes out", () => {
    expect(nextProjectColor([node(9, colour(6), "inbox")])).toBe(colour(0));
    expect(nextProjectColor([node(1, colour(2)), node(9, colour(6), "inbox")])).toBe(colour(3));
  });

  it("goes on from the nearest of the eight after any other colour", () => {
    // Blue, an old palette colour, is nearest to the fifth.
    expect(nextProjectColor([node(1, colour(2)), node(2, "hsl(217, 91%, 60%)")])).toBe(colour(5));
  });

  it("gives three projects in a row three different colours", () => {
    const made: string[] = [];
    for (let i = 0; i < 3; i++) made.push(nextProjectColor([node(1, "hsl(171, 60%, 45%)"), ...made.map((color, at) => node(at + 2, color))]));
    expect(made).toEqual([colour(2), colour(3), colour(4)]);
  });

  it("settles equal times by id", () => {
    const a = node(1, colour(1), null, "a");
    const b = node(1, colour(5), null, "b");
    expect(nextProjectColor([a, b])).toBe(nextProjectColor([b, a]));
  });
});
