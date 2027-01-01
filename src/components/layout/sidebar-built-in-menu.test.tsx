import "@testing-library/jest-dom/vitest";
import { act, cleanup, createEvent, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { useLocaleStore } from "@/stores/locale-store";
import type { Node } from "@/types";
import { Sidebar } from "./sidebar";

// The built-in entries' menu, with the real menu and tooltip parts (Phase 60, Task 290).

const push = vi.hoisted(() => vi.fn());
const pathname = vi.hoisted(() => ({ current: "/" }));
const systemNodes = vi.hoisted(() => ({ current: [] as unknown[] }));
vi.mock("next/navigation", () => ({
  usePathname: () => pathname.current,
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push }),
}));
vi.mock("@/hooks/use-inbox", () => ({ useInbox: () => ({ systemNodes: systemNodes.current, scratchCount: 0 }) }));
vi.mock("@/hooks/use-global-urgency", () => ({ useGlobalUrgency: () => null }));
vi.mock("@/lib/feedback/toast", () => ({ showToast: vi.fn(), showToastIn: vi.fn(), closeAllToasts: vi.fn() }));

const inbox = { ...baseEntities.node, id: "inbox", title: "Inbox", parentId: null, systemRole: "inbox", hiddenFromGrid: false } as Node;
const archive = { ...inbox, id: "archive", title: "Archive View", systemRole: "archive_view", hiddenFromGrid: true } as Node;

const entry = (name = "아이디어") => screen.getByRole("button", { name, hidden: true });
const rows = () => within(screen.getByRole("menu")).getAllByRole("menuitem").map((row) => row.textContent);

vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });

let view: ReturnType<typeof render>;
beforeEach(() => {
  systemNodes.current = [inbox, archive];
  pathname.current = "/";
  useLocaleStore.setState({ language: "ko" });
  view = render(<Sidebar />);
});
afterEach(async () => {
  // The end of a pressed menu key, until which the browser's own menu is refused.
  vi.useRealTimers();
  fireEvent.keyUp(window);
  await new Promise((resolve) => setTimeout(resolve));
  cleanup();
  vi.clearAllMocks();
});

describe("a built-in entry's menu", () => {
  it.each(["아이디어", "캘린더", "아카이브"])("holds Open alone for %s, by right-click", (name) => {
    fireEvent.pointerDown(entry(name), { button: 2, pointerType: "mouse" });
    const event = createEvent.contextMenu(entry(name), { clientX: 20, clientY: 200 });
    fireEvent(entry(name), event);
    expect(event.defaultPrevented).toBe(true);
    expect(rows()).toEqual(["열기↵"]);
    // Beside the entry, whose icon it would cover at the pointer.
    expect(screen.getByRole("menu")).toHaveAttribute("data-slot", "dropdown-menu-content");
  });

  it("goes to the page once, after the menu has closed and the entry has the focus back", async () => {
    let focused: Element | null = null;
    push.mockImplementationOnce(() => void (focused = document.activeElement));
    fireEvent.pointerDown(entry(), { button: 2, pointerType: "mouse" });
    fireEvent.contextMenu(entry());
    fireEvent.click(screen.getByRole("menuitem"));
    await waitFor(() => expect(push).toHaveBeenCalledExactlyOnceWith("/grid/inbox"));
    expect(focused).toBe(entry());
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("goes nowhere when the menu is closed with Esc", async () => {
    fireEvent.pointerDown(entry(), { button: 2, pointerType: "mouse" });
    fireEvent.contextMenu(entry());
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    await waitFor(() => expect(entry()).toHaveFocus());
    expect(push).not.toHaveBeenCalled();
  });

  it("forgets a chosen Open once it has run", async () => {
    fireEvent.pointerDown(entry(), { button: 2, pointerType: "mouse" });
    fireEvent.contextMenu(entry());
    fireEvent.click(screen.getByRole("menuitem"));
    await waitFor(() => expect(push).toHaveBeenCalledOnce());
    fireEvent.contextMenu(entry());
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(push).toHaveBeenCalledOnce();
  });

  it.each([
    ["the context-menu key", { key: "ContextMenu" }],
    ["Shift+F10", { key: "F10", shiftKey: true }],
    ["Ctrl+Enter", { key: "Enter", ctrlKey: true }],
  ])("opens by %s with the focus on its row, and the key goes no further", async (_name, init) => {
    entry().focus();
    expect(fireEvent.keyDown(entry(), init)).toBe(false);
    expect(rows()).toEqual(["열기↵"]);
    // Beside the entry, so it covers no other one (user, 2026-12-23).
    expect(screen.getByRole("menu")).toHaveAttribute("data-side", "right");
    await waitFor(() => expect(screen.getByRole("menuitem")).toHaveFocus());
    expect(push).not.toHaveBeenCalled();
  });

  it("opens for a contextmenu that no pointer made", () => {
    fireEvent.pointerDown(document.body, { button: 0 });
    entry().focus();
    fireEvent.keyDown(entry(), { key: "Shift" });
    fireEvent.contextMenu(entry());
    expect(screen.getByRole("menu")).toHaveAttribute("data-slot", "dropdown-menu-content");
  });

  it("opens no menu by key while a dialog is open", () => {
    render(<div role="dialog" />);
    fireEvent.keyDown(entry(), { key: "F10", shiftKey: true });
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("lets Enter press the entry, once for a held key, and opens no menu", () => {
    entry().focus();
    expect(fireEvent.keyDown(entry(), { key: "Enter" })).toBe(true);
    expect(fireEvent.keyDown(entry(), { key: "Enter", repeat: true })).toBe(false);
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.click(entry());
    expect(push).toHaveBeenCalledExactlyOnceWith("/grid/inbox");
  });

  it("opens by a finger held half a second, and not by a shorter press", () => {
    vi.useFakeTimers();
    fireEvent.pointerDown(entry(), { pointerType: "touch", button: 0, clientX: 20, clientY: 200 });
    act(() => void vi.advanceTimersByTime(300));
    fireEvent.pointerUp(entry(), { pointerType: "touch" });
    act(() => void vi.advanceTimersByTime(1000));
    expect(screen.queryByRole("menu")).toBeNull();

    fireEvent.pointerDown(entry(), { pointerType: "touch", button: 0, clientX: 20, clientY: 200 });
    act(() => void vi.advanceTimersByTime(500));
    expect(rows()).toEqual(["열기↵"]);
    expect(screen.getByRole("menu")).toHaveAttribute("data-slot", "dropdown-menu-content");
    const release = createEvent.touchEnd(entry(), { cancelable: true });
    fireEvent(entry(), release);
    expect(release.defaultPrevented).toBe(true);
  });

  it("speaks the device's language, and so does the entry, without a title", () => {
    act(() => useLocaleStore.setState({ language: "en" }));
    fireEvent.pointerDown(entry("Ideas"), { button: 2, pointerType: "mouse" });
    fireEvent.contextMenu(entry("Ideas"));
    expect(rows()).toEqual(["Open↵"]);
    expect(entry("Ideas")).not.toHaveAttribute("title");
  });

  it.each(["by key", "by right-click"])("shows no balloon for a pointer that comes while the menu is open %s", async (way) => {
    if (way === "by key") fireEvent.keyDown(entry(), { key: "F10", shiftKey: true });
    else {
      fireEvent.pointerDown(entry(), { button: 2, pointerType: "mouse" });
      fireEvent.contextMenu(entry());
    }
    expect(screen.getByRole("menu")).toBeInTheDocument();
    fireEvent.pointerMove(entry(), { pointerType: "mouse" });
    await act(() => new Promise((resolve) => setTimeout(resolve, 5)));
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("shows no tooltip over the open menu", async () => {
    fireEvent.pointerMove(entry(), { pointerType: "mouse" });
    expect(await screen.findByRole("tooltip")).toBeInTheDocument();
    fireEvent.keyDown(entry(), { key: "F10", shiftKey: true });
    expect(screen.queryByRole("tooltip")).toBeNull();
  });
});

describe("a menu left open while the page changes", () => {
  const openBy = {
    key: () => {
      entry().focus();
      fireEvent.keyDown(entry(), { key: "F10", shiftKey: true });
    },
    "right-click": () => {
      fireEvent.pointerDown(entry(), { button: 2, pointerType: "mouse" });
      fireEvent.contextMenu(entry());
    },
  };
  const go = (to: string) => {
    pathname.current = to;
    view.rerender(<Sidebar />);
  };

  it.each(["key", "right-click"] as const)("closes, opened by %s, opens nothing and gives the focus back", async (way) => {
    openBy[way]();
    expect(screen.getByRole("menu")).toBeInTheDocument();
    go("/grid/x");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await waitFor(() => expect(entry()).toHaveFocus());
    expect(push).not.toHaveBeenCalled();
    // The next one stays.
    openBy[way]();
    await act(() => new Promise((resolve) => setTimeout(resolve, 30)));
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("leaves the focus to what has it on the new page", async () => {
    openBy["right-click"]();
    const field = document.body.appendChild(document.createElement("input"));
    // As the menu goes the new page takes the focus.
    const observer = new MutationObserver(() => void (screen.queryByRole("menu") === null && field.focus()));
    observer.observe(document.body, { childList: true });
    go("/grid/x");
    await waitFor(() => expect(screen.queryByRole("menu")).toBeNull());
    await act(() => new Promise((resolve) => setTimeout(resolve, 30)));
    expect(field).toHaveFocus();
    observer.disconnect();
    field.remove();
  });

  it("stays when the page does", async () => {
    openBy.key();
    view.rerender(<Sidebar />);
    await act(() => new Promise((resolve) => setTimeout(resolve, 30)));
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });
});
