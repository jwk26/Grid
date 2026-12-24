import { renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { registerBitWindow, takeWindowFocus } from "@/lib/bit-window-focus";
import { takeGridAfterWindow, takeGridEntry } from "@/lib/grid-stop";
import { gridPage, lastCell } from "@/stores/grid-focus-store";
import { useOpenItem } from "./use-open-item";

const store = vi.hoisted(() => ({ getBit: vi.fn() }));
const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }) }));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: async () => store }));

/** As a toast has it: the page that gave the function is gone. */
const openItem: ReturnType<typeof useOpenItem> = (item) => {
  const { result, unmount } = renderHook(() => useOpenItem());
  unmount();
  return result.current(item);
};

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

describe("useOpenItem", () => {
  it("opens a step as its task's window, with the wish for that step", async () => {
    expect(await openItem({ kind: "bit", id: "t", parentId: "g", stepId: "s" })).toBe("performed");
    expect(push).toHaveBeenCalledExactlyOnceWith("/grid/g?bit=t");
    expect(takeWindowFocus("t")?.at).toEqual({ stepId: "s" });
  });

  it("opens a task moved meanwhile where it is now, and leaves the focus to its card there", async () => {
    store.getBit.mockResolvedValue({ id: "t", parentId: "g9", x: 11, y: 4 });
    expect(await openItem({ kind: "bit", id: "t", parentId: "g" })).toBe("performed");
    expect(push).toHaveBeenCalledExactlyOnceWith("/grid/g9?bit=t");
    expect(lastCell(gridPage("g9"))).toMatchObject({ x: 11, y: 4 });
  });

  it("keeps the place it was given for a task that is not in the account any more", async () => {
    store.getBit.mockResolvedValue(undefined);
    await openItem({ kind: "bit", id: "t", parentId: "g" });
    expect(push).toHaveBeenCalledExactlyOnceWith("/grid/g?bit=t");
  });

  it("only gives the focus to a task window that is open already", async () => {
    window.history.replaceState(null, "", "/calendar/weekly?bit=t");
    const focus = vi.fn();
    const end = registerBitWindow("t", focus);
    await openItem({ kind: "bit", id: "t", parentId: "g", stepId: "s" });
    await openItem({ kind: "bit", id: "t", parentId: "g" });
    end();
    expect(focus.mock.calls).toEqual([[{ stepId: "s" }], ["window"]]);
    expect(push).not.toHaveBeenCalled();
    expect(takeWindowFocus("t")).toBeNull();
  });

  it("only gives the focus to the Grid in view", async () => {
    window.history.replaceState(null, "", "/grid/g");
    const cell = stop();
    await openItem({ kind: "node", id: "g", parentId: null });
    expect(document.activeElement).toBe(cell);
    expect(push).not.toHaveBeenCalled();
    // No wish is left for a later Grid.
    expect(takeGridEntry("g")).toBe(false);
  });

  it("closes the task window that lies over the project chosen, for the focus of its Grid", async () => {
    window.history.replaceState(null, "", "/grid/g?bit=t");
    stop();
    await openItem({ kind: "node", id: "g", parentId: null });
    expect(push).toHaveBeenCalledExactlyOnceWith("/grid/g");
    expect(document.activeElement).toBe(document.body);
    expect(takeGridAfterWindow()).toBe(true);
  });
});
