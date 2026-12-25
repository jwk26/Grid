import { afterEach, describe, expect, it } from "vitest";
import { onRouterTransitionStart } from "@/instrumentation-client";
import { gridInView, gridOnScreen } from "./open-item";

const at = (path: string) => window.history.replaceState(null, "", path);
afterEach(() => {
  at("/");
  onRouterTransitionStart("/");
});

describe("gridInView", () => {
  it("is the Grid in the address until another page is asked for, and that one once it is there", () => {
    expect(gridInView()).toBeNull();
    onRouterTransitionStart("/grid/p");
    expect(gridOnScreen()).toBeNull();
    expect(gridInView()).toBeUndefined();
    at("/grid/p");
    expect(gridInView()).toBe("p");
  });

  it("is not left for a task window, by its close or by a press on the page in view", () => {
    at("/grid/p");
    for (const url of ["/grid/p?bit=b", "?bit=b", "http://localhost:3000/grid/p/", "/grid/p"]) {
      onRouterTransitionStart(url);
      expect(gridInView()).toBe("p");
    }
  });

  it("is in view again when the page asked for gives way to it", () => {
    onRouterTransitionStart("/calendar/weekly");
    expect(gridInView()).toBeUndefined();
    onRouterTransitionStart("/");
    expect(gridInView()).toBeNull();
  });

  it("is none on a page without a Grid", () => {
    at("/trash");
    onRouterTransitionStart("/trash");
    expect(gridInView()).toBeUndefined();
  });
});
