import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { registerBitWindow, takeWindowFocus } from "@/lib/bit-window-focus";
import { takeGridAfterWindow, takeGridEntry } from "@/lib/grid-stop";
import { openItem } from "@/lib/open-item";

const store = vi.hoisted(() => ({ getBit: vi.fn() }));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: async () => store }));

const push = vi.fn();
beforeEach(() => {
  vi.clearAllMocks();
  store.getBit.mockResolvedValue({ id: "t", parentId: "g", x: 1, y: 2 });
  takeGridAfterWindow();
  takeWindowFocus(null);
});
afterEach(() => {
  window.history.replaceState(null, "", "/");
  document.body.innerHTML = "";
});

const stop = () => {
  document.body.innerHTML = '<div data-grid-stop="" tabindex="0"></div>';
  return document.querySelector("[data-grid-stop]");
};

describe("openItem", () => {
  it("opens a step as its task's window, with the wish for that step", async () => {
    expect(await openItem({ kind: "bit", id: "t", parentId: "g", stepId: "s" }, push)).toBe("performed");
    expect(push).toHaveBeenCalledExactlyOnceWith("/grid/g?bit=t");
    expect(takeWindowFocus("t")?.at).toEqual({ stepId: "s" });
  });

  it("only gives the focus to a task window that is open already", async () => {
    window.history.replaceState(null, "", "/calendar/weekly?bit=t");
    const focus = vi.fn();
    const end = registerBitWindow("t", focus);
    await openItem({ kind: "bit", id: "t", parentId: "g", stepId: "s" }, push);
    await openItem({ kind: "bit", id: "t", parentId: "g" }, push);
    end();
    expect(focus.mock.calls).toEqual([[{ stepId: "s" }], ["window"]]);
    expect(push).not.toHaveBeenCalled();
    expect(takeWindowFocus("t")).toBeNull();
  });

  it("only gives the focus to the Grid in view", async () => {
    window.history.replaceState(null, "", "/grid/g");
    const cell = stop();
    await openItem({ kind: "node", id: "g", parentId: null }, push);
    expect(document.activeElement).toBe(cell);
    expect(push).not.toHaveBeenCalled();
    // No wish is left for a later Grid.
    expect(takeGridEntry("g")).toBe(false);
  });

  it("closes the task window that lies over the project chosen, for the focus of its Grid", async () => {
    window.history.replaceState(null, "", "/grid/g?bit=t");
    stop();
    await openItem({ kind: "node", id: "g", parentId: null }, push);
    expect(push).toHaveBeenCalledExactlyOnceWith("/grid/g");
    expect(document.activeElement).toBe(document.body);
    expect(takeGridAfterWindow()).toBe(true);
  });
});
