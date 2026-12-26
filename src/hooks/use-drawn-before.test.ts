import { act, renderHook } from "@testing-library/react";
import { expect, it } from "vitest";
import { cardVariants } from "@/lib/animations/grid";
import { useDrawnBefore } from "./use-drawn-before";

it("knows at each drawing what the one before had, so a moved card is not new and one that came back is", () => {
  const seen: string[][] = [];
  const { rerender } = renderHook(({ ids }) => void seen.push([...useDrawnBefore(ids)]), { initialProps: { ids: ["a"] } });
  const draw = (ids: string[]) => {
    seen.length = 0;
    act(() => rerender({ ids }));
    return seen[0];
  };
  expect(draw(["a", "b"])).toEqual(["a"]);
  expect(draw(["b"])).toEqual(["a", "b"]);
  expect(draw(["a", "b"])).toEqual(["b"]);
});

it("lets a card that stands in another cell go at once, and one that has left shrink", () => {
  const exit = cardVariants("a").exit as (here?: ReadonlySet<string>) => { transition: { duration: number }; scale?: number };
  expect(exit(new Set(["a"]))).toEqual({ opacity: 0, transition: { duration: 0 } });
  expect(exit(new Set(["b"])).scale).toBeLessThan(1);
  expect(exit(undefined).scale).toBeLessThan(1);
});
