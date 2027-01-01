import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const KEY = "griddo-deepest-notice-seen";
const saved = new Map<string, string>();
let isBlocked = false;
const refuse = () => {
  if (isBlocked) throw new Error("blocked");
};
vi.stubGlobal("localStorage", {
  getItem: (key: string) => (refuse(), saved.get(key) ?? null),
  setItem: (key: string, value: string) => (refuse(), void saved.set(key, value)),
});

/** A page load: the module's own mark starts over. */
async function load() {
  vi.resetModules();
  const { DeepestNotice } = await import("./deepest-notice");
  const { useLocaleStore } = await import("@/stores/locale-store");
  const { openQuickAdd, closeQuickAdd } = await import("@/stores/quick-add-store");
  const { useQuickCaptureStore } = await import("@/stores/quick-capture-store");
  const { useToastAnchorStore } = await import("@/stores/toast-anchor-store");
  useLocaleStore.setState({ language: "ko" });
  const stores = {
    launcher: (isOpen: boolean) => useQuickCaptureStore.setState({ activeOverlay: isOpen ? "launcher" : null }),
    drag: (dragActive: boolean) => useToastAnchorStore.setState({ dragActive }),
    field: (isOpen: boolean) => (isOpen ? openQuickAdd({ page: "deep", x: 0, y: 0 }) : closeQuickAdd()),
  };
  const view = (nodeId: string | null, recheckKey = "") => (
    <>
      <div data-grid-stop="" tabIndex={0}>
        stop
      </div>
      <DeepestNotice nodeId={nodeId} recheckKey={recheckKey} />
    </>
  );
  return { view, stores, ...render(view(null)) };
}
const settle = () => act(() => new Promise((resolve) => setTimeout(resolve, 30)));
const notice = () => screen.queryByRole("alertdialog");

beforeEach(() => {
  saved.clear();
  isBlocked = false;
});
afterEach(async () => {
  cleanup();
  await new Promise((resolve) => setTimeout(resolve));
  window.history.replaceState(null, "", "/");
});

describe("the deepest-level notice", () => {
  it("shows on the Grid of a level 2 Node, with the focus on 확인", async () => {
    const { view, rerender } = await load();
    await settle();
    expect(notice()).toBeNull();
    rerender(view("deep"));
    await settle();
    expect(notice()).toHaveAccessibleName("더 이상 하위 프로젝트를 만들 수 없어요");
    expect(notice()).toHaveAccessibleDescription("너무 잘게 나누면 오히려 시작하기 어려워요. 이곳에서는 할 일에만 집중해 보세요.");
    expect(screen.getByText("할 일").tagName).toBe("STRONG");
    expect(screen.getByRole("button", { name: "확인" })).toHaveFocus();
    expect(saved.has(KEY)).toBe(false);
  });

  it.each(["확인", "Esc", "the page"])("closed by %s it is marked, and not shown again after a reload", async (way) => {
    const first = await load();
    first.rerender(first.view("deep"));
    await settle();
    if (way === "확인") fireEvent.click(screen.getByRole("button", { name: "확인" }));
    else if (way === "Esc") fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    else first.rerender(first.view(null));
    await settle();
    expect(notice()).toBeNull();
    expect(saved.has(KEY)).toBe(true);
    if (way !== "the page") expect(screen.getByText("stop")).toHaveFocus();
    first.rerender(first.view("deep"));
    await settle();
    expect(notice()).toBeNull();
    cleanup();
    const second = await load();
    second.rerender(second.view("deep"));
    await settle();
    expect(notice()).toBeNull();
  });

  it("without storage it shows once per page load", async () => {
    isBlocked = true;
    for (let loads = 0; loads < 2; loads += 1) {
      const { view, rerender } = await load();
      rerender(view("deep"));
      await settle();
      fireEvent.click(screen.getByRole("button", { name: "확인" }));
      rerender(view(null));
      rerender(view("other"));
      await settle();
      expect(notice()).toBeNull();
      cleanup();
    }
  });

  it.each(["dialog", "menu", "launcher", "drag", "field"] as const)("waits for a %s, and leaving meanwhile marks nothing", async (what) => {
    const { view, stores, rerender } = await load();
    const element = document.createElement("div");
    element.setAttribute("role", what);
    const set = (isOpen: boolean) => {
      if (what !== "dialog" && what !== "menu") return stores[what](isOpen);
      if (isOpen) document.body.append(element);
      else element.remove();
    };
    set(true);
    rerender(view("deep"));
    await settle();
    expect(notice()).toBeNull();
    rerender(view(null));
    await settle();
    expect(saved.has(KEY)).toBe(false);
    rerender(view("deep"));
    await settle();
    act(() => set(false));
    await settle();
    expect(notice()).not.toBeNull();
  });

  it("does not wait for the development panel", async () => {
    const { view, rerender } = await load();
    const panel = document.createElement("div");
    panel.toggleAttribute("data-inert-exempt");
    panel.toggleAttribute("data-state-switch");
    document.body.append(panel);
    rerender(view("deep"));
    await settle();
    panel.remove();
    expect(notice()).not.toBeNull();
  });

  it("waits for a task window in the address", async () => {
    const { view, rerender } = await load();
    window.history.replaceState(null, "", "/grid/deep?bit=b");
    rerender(view("deep", "b"));
    await settle();
    expect(notice()).toBeNull();
    window.history.replaceState(null, "", "/grid/deep");
    rerender(view("deep", ""));
    await settle();
    expect(notice()).not.toBeNull();
  });

  it("waits for the window that a menu's row opens as the menu goes", async () => {
    const { view, rerender } = await load();
    const layer = (role: string) => document.body.appendChild(Object.assign(document.createElement("div"), { role }));
    const menu = layer("menu");
    menu.setAttribute("role", "menu");
    rerender(view("deep"));
    await settle();
    let opened: HTMLElement | null = null;
    await act(async () => {
      setTimeout(() => {
        opened = layer("dialog");
        opened.setAttribute("role", "dialog");
      });
      menu.remove();
    });
    await settle();
    expect(notice()).toBeNull();
    opened!.remove();
    await settle();
    expect(notice()).toBeInTheDocument();
  });

  it("a key held since before it opened does not close it", async () => {
    const { view, rerender } = await load();
    rerender(view("deep"));
    await settle();
    fireEvent.keyDown(document.activeElement!, { key: "Escape", repeat: true });
    expect(fireEvent.keyDown(document.activeElement!, { key: "Enter", repeat: true })).toBe(false);
    await settle();
    expect(notice()).not.toBeNull();
    expect(saved.has(KEY)).toBe(false);
  });
});
