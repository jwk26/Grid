import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { useLocaleStore } from "@/stores/locale-store";
import type { Node } from "@/types";
import { Sidebar } from "./sidebar";

// The order, the names and the current place of the rail on every page (Phase 70, Task 324).

const state = vi.hoisted(() => ({ pathname: "/", systemNodes: [] as unknown[], push: vi.fn(), request: vi.fn() }));
vi.mock("next/navigation", () => ({
  usePathname: () => state.pathname,
  useSearchParams: () => new URLSearchParams(),
  useRouter: () => ({ push: state.push }),
}));
vi.mock("@/hooks/use-inbox", () => ({ useInbox: () => ({ systemNodes: state.systemNodes, scratchCount: 0 }) }));
vi.mock("@/hooks/use-global-urgency", () => ({ useGlobalUrgency: () => null }));
vi.mock("@/hooks/use-triage-departure", () => ({
  captureTriageRouteFocus: () => () => undefined,
  cancelWaitingTriageDeparture: vi.fn(),
  requestActiveTriageDeparture: state.request,
  useTriageRouteFocusHandoff: vi.fn(),
}));
vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });

const inbox = { ...baseEntities.node, id: "inbox", title: "Inbox", parentId: null, systemRole: "inbox" } as Node;
const archive = { ...inbox, id: "archive", title: "Archive View", systemRole: "archive_view" } as Node;

const point = async (name: string) => {
  fireEvent.pointerMove(screen.getByRole("button", { name }), { pointerType: "mouse" });
  await act(() => new Promise((resolve) => setTimeout(resolve, 5)));
};
const PAGES = ["/", "/grid/some-node", "/grid/inbox", "/grid/archive", "/calendar/weekly", "/calendar/monthly", "/trash"];
const entries = () => [...document.querySelectorAll<HTMLElement>("[data-sidebar-key]")];
const current = () => entries().filter((entry) => entry.getAttribute("aria-current") === "page").map((entry) => entry.dataset.sidebarKey);

beforeEach(() => {
  state.pathname = "/";
  state.systemNodes = [inbox, archive];
  useLocaleStore.setState({ language: "ko" });
});
afterEach(async () => {
  // The end of a pressed menu key, until which the browser's own menu is refused.
  fireEvent.keyUp(window);
  await new Promise((resolve) => setTimeout(resolve));
  cleanup();
  vi.clearAllMocks();
});

describe("the rail", () => {
  it.each(PAGES)("has the same entries in the same order on %s, in both languages, without a title", (page) => {
    state.pathname = page;
    const { rerender } = render(<Sidebar onAddClick={() => undefined} />);
    const names = () => entries().map((entry) => entry.getAttribute("aria-label"));
    expect(names()).toEqual(["홈", "추가", "런처", "아이디어", "캘린더", "아카이브", "휴지통", "테마", "백업", "계정"]);
    expect(entries().map((entry) => entry.closest<HTMLElement>("[data-sidebar-zone]")?.dataset.sidebarZone).join("")).toBe("aaabbbcccc");
    expect(document.querySelector("[title]")).toBeNull();
    useLocaleStore.setState({ language: "en" });
    rerender(<Sidebar onAddClick={() => undefined} />);
    expect(names()).toEqual(["Home", "Add", "Launcher", "Ideas", "Calendar", "Archive", "Trash", "Theme", "Backup", "Account"]);
  });

  it.each([
    ["/", ["home"]],
    ["/grid/some-node", []],
    ["/grid/inbox", ["inbox"]],
    ["/grid/archive", ["archive"]],
    ["/calendar/weekly", ["calendar"]],
    ["/calendar/monthly", ["calendar"]],
    ["/trash", ["trash"]],
  ])("marks the place of %s", (page, keys) => {
    state.pathname = page;
    render(<Sidebar />);
    expect(current()).toEqual(keys);
  });

  it("holds the places of the built-in entries before their Nodes are read, and they do nothing", () => {
    state.systemNodes = [];
    render(<Sidebar />);
    const ideas = screen.getByRole("button", { name: "아이디어" });
    expect(entries()).toHaveLength(10);
    expect(current()).toEqual(["home"]);
    fireEvent.click(ideas);
    fireEvent.pointerDown(ideas, { button: 2, pointerType: "mouse" });
    expect(fireEvent.contextMenu(ideas)).toBe(false);
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.keyDown(ideas, { key: "F10", shiftKey: true });
    expect(state.request).not.toHaveBeenCalled();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("goes to every page by the way that the Ideas page may ask about", () => {
    state.pathname = "/grid/some-node";
    render(<Sidebar />);
    for (const name of ["홈", "아이디어", "캘린더", "아카이브", "휴지통"]) fireEvent.click(screen.getByRole("button", { name }));
    expect(state.request.mock.calls.map(([to]) => to.id)).toEqual(["/", "/grid/inbox", "/calendar/weekly", "/grid/archive", "/trash"]);
    expect(state.push).not.toHaveBeenCalled();
  });

  it.each([["MacIntel", "런처⌘K"], ["Win32", "런처Ctrl K"]])("tells the launcher's key on %s", async (platform, text) => {
    vi.spyOn(navigator, "platform", "get").mockReturnValue(platform);
    render(<Sidebar />);
    await point("런처");
    expect(screen.getByRole("tooltip")).toHaveTextContent(text);
    vi.restoreAllMocks();
  });

  it("shows Home's balloon only where it reveals no path", async () => {
    const handlers = { onPointerEnter: vi.fn(), onPointerLeave: vi.fn(), onPointerMove: vi.fn(), onFocus: vi.fn(), onBlur: vi.fn() };
    const { rerender } = render(<Sidebar />);
    await point("홈");
    expect(screen.getByRole("tooltip")).toHaveTextContent("홈");
    rerender(<Sidebar homeRevealHandlers={handlers} />);
    expect(screen.queryByRole("tooltip")).toBeNull();
    await point("홈");
    expect(handlers.onPointerMove).toHaveBeenCalled();
  });

  it("shows no browser menu on the rail, and leaves it to the path and to the windows of its entries", () => {
    render(<Sidebar breadcrumbSlot={<button type="button">path</button>} onAddClick={() => undefined} />);
    // `false`: the browser's menu was refused.
    for (const name of ["홈", "추가", "런처", "휴지통", "테마", "백업", "계정"]) expect(fireEvent.contextMenu(screen.getByRole("button", { name }))).toBe(false);
    expect(fireEvent.contextMenu(document.querySelector('[data-slot="sidebar-scroll"]')!)).toBe(false);
    expect(screen.queryByRole("menu")).toBeNull();
    expect(fireEvent.contextMenu(screen.getByRole("button", { name: "path" }))).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: "계정" }));
    expect(fireEvent.contextMenu(screen.getByRole("alertdialog"))).toBe(true);
  });

  it("keeps the path after Home in the document, in no zone that could hold or fade it", () => {
    render(<Sidebar breadcrumbSlot={<button type="button">path</button>} />);
    expect(document.querySelectorAll("button")[1]).toHaveTextContent("path");
    expect(document.querySelector('[data-app-role="breadcrumb-slot"]')).toHaveClass("fixed");
    expect(document.querySelector('[data-app-role="breadcrumb-slot"]')?.closest("[data-dim]")).toBeNull();
  });

  it.each([
    ["/", "home"],
    ["/grid/some-node", "home"],
    ["/grid/inbox", "inbox"],
    ["/trash", "trash"],
  ])("is one toolbar and one Tab stop, on %s at %s, whichever entries it has", (page, key) => {
    state.pathname = page;
    const stop = () => entries().filter((entry) => entry.tabIndex === 0 && !entry.matches(":disabled")).map((entry) => entry.dataset.sidebarKey);
    const { rerender } = render(<Sidebar onAddClick={() => undefined} />);
    expect(screen.getByRole("toolbar")).toHaveAttribute("aria-orientation", "vertical");
    expect(entries().every((entry) => screen.getByRole("toolbar").contains(entry))).toBe(true);
    expect(stop()).toEqual([key]);
    // The `+` had the focus, then the project goes away: its button is another one, and disabled.
    act(() => screen.getByRole("button", { name: "추가" }).focus());
    expect(stop()).toEqual(["add"]);
    act(() => screen.getByRole("button", { name: "추가" }).blur());
    rerender(<Sidebar addDisabledReason="no" />);
    expect(stop()).toEqual(["launcher"]);
  });

  it("tells the look that another page has come, and not between the two views of the Calendar", () => {
    const isArriving = () => screen.getByRole("toolbar").hasAttribute("data-arriving");
    const { rerender } = render(<Sidebar />);
    state.pathname = "/calendar/weekly";
    rerender(<Sidebar />);
    expect(isArriving()).toBe(true);
    state.pathname = "/calendar/monthly";
    rerender(<Sidebar />);
    expect(isArriving()).toBe(false);
  });
});
