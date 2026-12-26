import { act, cleanup, renderHook } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { forgetNew, markNew, useIsNew, useNewItemsOf, useNewItemsStore } from "./new-items-store";

const news = () => Object.keys(useNewItemsStore.getState().items);
beforeEach(() => forgetNew(news()));
afterEach(cleanup);

const grid = (parentId: string | null, ids: string[], wrapper?: typeof StrictMode) =>
  renderHook(({ parentId, ids }) => useNewItemsOf(parentId, ids), { initialProps: { parentId, ids }, wrapper });

describe("what was made in this tab", () => {
  it("is new on the Grid it was made for, Home too, and on no other", () => {
    markNew("a", null);
    markNew("b", "work");
    const isNew = (id: string, parentId: string | null) => renderHook(() => useIsNew(id, parentId)).result.current;
    expect([isNew("a", null), isNew("b", "work")]).toEqual([true, true]);
    expect([isNew("a", "work"), isNew("b", null), isNew("c", null)]).toEqual([false, false, false]);
  });

  it("is new until its Grid is left, by another Grid or by any other page", () => {
    markNew("a", null);
    const home = grid(null, ["a"]);
    home.rerender({ parentId: null, ids: ["a", "x"] });
    expect(news()).toEqual(["a"]);
    markNew("b", "work");
    home.rerender({ parentId: "work", ids: [] });
    expect(news()).toEqual(["b"]);
    home.rerender({ parentId: "work", ids: ["b"] });
    home.unmount();
    expect(news()).toEqual([]);
  });

  it("stays new when it comes while its Grid is being left, until that Grid is opened next and left", () => {
    const first = grid("work", []);
    markNew("late", "work");
    first.unmount();
    expect(news()).toEqual(["late"]);
    grid(null, []).unmount();
    expect(news()).toEqual(["late"]);
    grid("work", ["late"]).unmount();
    expect(news()).toEqual([]);
  });

  it("outlives the double mount of development, whose Grid has drawn nothing yet", () => {
    markNew("a", "work");
    const view = grid("work", [], StrictMode);
    view.rerender({ parentId: "work", ids: ["a"] });
    expect(news()).toEqual(["a"]);
    view.unmount();
    expect(news()).toEqual([]);
  });

  it("tells a card when it is new no more", () => {
    markNew("a", null);
    const { result } = renderHook(() => useIsNew("a", null));
    act(() => forgetNew(["a"]));
    expect(result.current).toBe(false);
  });
});
