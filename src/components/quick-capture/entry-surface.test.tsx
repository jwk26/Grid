import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { usePathname, useSearchParams } from "next/navigation";
import { useLayoutEffect } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Launcher } from "@/components/launcher/launcher";
import { redraw } from "@/hooks/redraw-test-utils";
import { useOpenItem } from "@/hooks/use-open-item";
import { baseEntities } from "@/lib/db/boundary-cases";
import { wantWindowFocus, takeWindowFocus } from "@/lib/bit-window-focus";
import { dropGridEntry, enterGrid } from "@/lib/grid-stop";
import { useCalendarStore } from "@/stores/calendar-store";
import { useLocaleStore } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import type { Node } from "@/types";
import { EntrySurface } from "./entry-surface";

// The `+` menu (SPEC Quick Capture), on the real read of the page under it and beside the real launcher.

const route = vi.hoisted(() => ({ pathname: "/", bit: null as string | null, push: vi.fn() }));
vi.mock("next/navigation", async () => {
  const { useRedraw } = await import("@/hooks/redraw-test-utils");
  return {
    useRouter: () => ({ push: route.push }),
    usePathname: () => (useRedraw(), route.pathname),
    useSearchParams: () => (useRedraw(), new URLSearchParams(route.bit === null ? "" : `bit=${route.bit}`)),
  };
});
const account = vi.hoisted(() => ({ nodes: [] as unknown[], full: [] as (string | null)[], hold: null as Promise<void> | null, holdHome: null as Promise<void> | null }));
vi.mock("@/lib/db/datastore", async () => {
  const { onRedraw } = await import("@/hooks/redraw-test-utils");
  const cells = Array.from({ length: 162 }, (_, i) => `${i % 18},${Math.floor(i / 18)}`);
  const read = {
    getNode: async (id: string) => (await account.hold, (account.nodes as Node[]).find((node) => node.id === id)),
    getBit: async () => undefined,
    getAllActiveNodes: async () => account.nodes,
    getAllActiveBits: async () => [],
    getGridOccupancy: async (id: string | null) => (id === null && (await account.holdHome), new Set(account.full.includes(id) ? cells : [])),
    searchAll: async () => [],
  };
  return {
    getDataStore: async () => read,
    liveRead: (reader: (from: typeof read) => Promise<unknown>) => ({
      subscribe: ({ next }: { next: (value: unknown) => void }) => {
        let isOn = true;
        const emit = () => void reader(read).then((value) => isOn && next(value));
        const off = onRedraw(emit);
        emit();
        return { unsubscribe: () => ((isOn = false), off()) };
      },
    }),
  };
});
vi.mock("@/hooks/use-create-item", () => ({ useCreateItem: () => vi.fn() }));

const node = (id: string, level: number, more: Partial<Node> = {}): Node => ({
  ...baseEntities.node, id, title: id, parentId: null, level, systemRole: null, deletedAt: null, archivedAt: null, ...more,
});
const flush = () => act(() => new Promise<void>((done) => setTimeout(done, 15)));
const change = async (update: () => void) => {
  update();
  redraw();
  await flush();
};
const row = (name: string) => screen.getByRole("menuitem", { name });
const add = () => screen.getByRole("button", { name: "추가" });
const store = () => useQuickCaptureStore.getState();
const isOpen = () => screen.queryByRole("menu") !== null;
const NAMES = { node: "프로젝트", bit: "할 일" } as const;
/** Why a row is dimmed; `UNAVAILABLE` for one that does not say, since the page does. */
const why = (kind: keyof typeof NAMES) => {
  const item = row(NAMES[kind]);
  if (item.getAttribute("aria-disabled") !== "true") return null;
  const reason = item.querySelector("[data-part=reason]");
  return reason === null && item.textContent === NAMES[kind] ? UNAVAILABLE : (reason?.textContent ?? "");
};

/** Whether the menu is there as a new page has just been drawn, and may take the focus. */
const seen: boolean[] = [];
function NewPage() {
  const page = `${usePathname()}?${useSearchParams()}`;
  useLayoutEffect(() => void seen.push(isOpen()), [page]);
  return null;
}

function Page() {
  const openItem = useOpenItem();
  return (
    <>
      <aside data-part="sidebar">
        <button data-app-role="add-button" onClick={(event) => store().toggleEntry(event.detail === 0)} type="button">추가</button>
      </aside>
      <button type="button">elsewhere</button>
      <button onClick={() => void openItem({ kind: "node", id: "level-0", parentId: null })} type="button">열기</button>
      <EntrySurface />
      <NewPage />
      <Launcher onCreateIdea={vi.fn()} />
    </>
  );
}
async function openOn(pathname = "/", { detail = 1 } = {}) {
  route.pathname = pathname;
  window.history.replaceState(null, "", pathname);
  const view = render(<Page />);
  fireEvent.click(add(), { detail });
  await flush();
  return view;
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  useLocaleStore.setState({ language: "ko" });
  Object.assign(route, { pathname: "/", bit: null });
  account.full = [];
  account.hold = account.holdHome = null;
  account.nodes = [
    node("level-0", 0), node("level-1", 1), node("level-2", 2), node("inbox", 0, { systemRole: "inbox" }), node("archive", 0, { systemRole: "archive_view" }),
    node("trashed", 0, { deletedAt: 1 }), node("deep-archived", 2, { archivedAt: 1 }),
  ];
});
afterEach(async () => {
  fireEvent.keyUp(window);
  cleanup();
  await new Promise((done) => setTimeout(done, 5));
  dropGridEntry("x");
  takeWindowFocus(null);
  useQuickCaptureStore.setState({ activeOverlay: null, createDialog: null });
  vi.clearAllMocks();
});

const FULL = "빈 칸이 없어요";
const DEEPEST = "이미 가장 깊은 층이에요";
const UNAVAILABLE = "이 프로젝트는 열 수 없어요";
const HOME = { id: null, level: 0 };
const AT_HOME = { node: { grid: HOME }, bit: { grid: HOME, parentId: null } };
/** The page, the full Grids, why each row is dimmed, and what each opens. */
const TABLE = [
  ...["/", "/grid/inbox", "/grid/archive", "/trash", "/calendar/weekly", "/calendar/monthly"].flatMap((page) => [
    [page, [], null, null, AT_HOME],
    [page, [null], FULL, null, AT_HOME],
  ]),
  ...[0, 1].flatMap((level) => {
    const grid = { id: `level-${level}`, level: level + 1 };
    const opens = { node: { grid }, bit: { grid, parentId: grid.id } };
    return [
      [`/grid/level-${level}`, [null], null, null, opens],
      [`/grid/level-${level}`, [grid.id], FULL, FULL, opens],
    ];
  }),
  ["/grid/level-2", [], DEEPEST, null, { bit: { grid: { id: "level-2", level: 3 }, parentId: "level-2" } }],
  ["/grid/level-2", ["level-2"], DEEPEST, FULL, {}],
  ["/grid/trashed", [], UNAVAILABLE, UNAVAILABLE, {}],
  ["/grid/deep-archived", ["deep-archived"], UNAVAILABLE, UNAVAILABLE, {}],
  ["/grid/of-another-account", [null], UNAVAILABLE, UNAVAILABLE, {}],
] as [string, (string | null)[], string | null, string | null, { node?: object; bit?: object }][];

describe("what the + makes on each page", () => {
  it.each(TABLE)("%s with %j full: 프로젝트 %s, 할 일 %s, as the launcher says", async (page, full, nodeWhy, bitWhy, opens) => {
    account.full = full;
    useCalendarStore.setState({ drillDownPath: ["level-0"] });
    for (const kind of ["idea", "node", "bit"] as const) {
      await openOn(page);
      expect(screen.getAllByRole("menuitem").map((item) => item.firstElementChild?.nextSibling?.textContent)).toEqual(["아이디어", "프로젝트", "할 일"]);
      expect([why("node"), why("bit")]).toEqual([nodeWhy, bitWhy]);
      const isDim = kind !== "idea" && why(kind) !== null;
      fireEvent.click(row(kind === "idea" ? "아이디어" : NAMES[kind]));
      await flush();
      if (isDim) {
        expect(isOpen()).toBe(true);
        expect(store().createDialog).toBeNull();
      } else {
        expect(isOpen()).toBe(false);
        if (kind === "idea") expect(store()).toMatchObject({ activeOverlay: "scratch", idea: { opener: add() } });
        else {
          expect(store().createDialog).toMatchObject({ kind, ...opens[kind] });
          expect(store().createOpener).toBe(add());
        }
      }
      const fromMenu = store().createDialog;
      act(() => useQuickCaptureStore.setState({ activeOverlay: null, createDialog: null }));
      await flush();
      if (kind !== "idea") {
        fireEvent.keyDown(window, { key: "k", metaKey: true });
        await flush();
        const action = screen.getAllByRole("option").find((option) => option.getAttribute("aria-label")?.startsWith(`${NAMES[kind]} 추가`))!;
        const reason = kind === "node" ? nodeWhy : bitWhy;
        expect(action.getAttribute("aria-disabled")).toBe(reason === null ? null : "true");
        if (reason !== null) expect(action).toHaveAccessibleName(`${NAMES[kind]} 추가, ${reason}`);
        // Away from what is pressed next, which the launcher would take for the second press of a double click.
        fireEvent.click(action, { clientX: 900 });
        await flush();
        expect(store().createDialog && { ...store().createDialog, opening: 0 }).toEqual(fromMenu && { ...fromMenu, opening: 0 });
      }
      cleanup();
      act(() => useQuickCaptureStore.setState({ activeOverlay: null, createDialog: null }));
    }
  });

  it("follows the page while it is open: a Grid that fills up, goes to Trash, comes back, and is deleted for good", async () => {
    await openOn("/grid/level-0");
    const menu = screen.getByRole("menu");
    const whys = () => [why("node"), why("bit")];
    expect(whys()).toEqual([null, null]);
    await change(() => (account.full = ["level-0"]));
    expect(whys()).toEqual([FULL, FULL]);
    const nodes = account.nodes;
    await change(() => (account.nodes = [node("level-0", 0, { deletedAt: 5 })]));
    expect(whys()).toEqual([UNAVAILABLE, UNAVAILABLE]);
    await change(() => (account.nodes = nodes));
    expect(whys()).toEqual([FULL, FULL]);
    // Deleted for good, there is no Grid to read, and Home's own cells are not waited for.
    account.holdHome = new Promise(() => {});
    await change(() => (account.nodes = []));
    expect(whys()).toEqual([UNAVAILABLE, UNAVAILABLE]);
    // The same menu all along.
    expect(screen.getByRole("menu")).toBe(menu);
  });

  it("is drawn once the page is read", async () => {
    let read = () => {};
    account.hold = new Promise((done) => (read = done));
    await openOn("/grid/level-2");
    expect(isOpen()).toBe(false);
    read();
    await flush();
    expect(why("node")).toBe(DEEPEST);
  });
});

describe("its two groups", () => {
  it.each([
    ["ko", "추가", ["가볍게 메모하고 나중에 배치해요", "원하는 위치에 바로 배치해요"], ["아이디어", "프로젝트", "할 일"]],
    ["en", "Add", ["Jot down, place it later", "Place it now"], ["Idea", "Project", "Task"]],
  ] as const)("are named by their words, in %s", async (language, name, heads, rows) => {
    await openOn();
    act(() => useLocaleStore.setState({ language }));
    expect(screen.getByRole("menu")).toHaveAccessibleName(name);
    expect(screen.getAllByRole("group").map((group) => document.getElementById(group.getAttribute("aria-labelledby")!)?.textContent)).toEqual(heads);
    expect(screen.getAllByRole("menuitem").map((item) => item.textContent)).toEqual(rows);
    expect(document.querySelector("[role=menu] kbd")).toBeNull();
  });
});

describe("its focus and its ways out", () => {
  it("puts the focus on the first row when a key opened it, a dimmed row included, whose Enter does nothing", async () => {
    await openOn("/grid/trashed", { detail: 0 });
    expect(row("아이디어")).toHaveFocus();
    fireEvent.keyDown(row("아이디어"), { key: "ArrowDown" });
    await flush();
    expect(row("프로젝트")).toHaveFocus();
    fireEvent.keyDown(row("프로젝트"), { key: "Enter" });
    fireEvent.keyUp(row("프로젝트"), { key: "Enter" });
    await flush();
    expect(isOpen()).toBe(true);
    expect(store().createDialog).toBeNull();
    cleanup();
    act(() => store().closeAll());
    await openOn();
    expect(row("아이디어")).not.toHaveFocus();
  });

  it("gives the focus back to the + on Esc and on a press elsewhere", async () => {
    await openOn();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await flush();
    expect(isOpen()).toBe(false);
    expect(store().activeOverlay).toBeNull();
    expect(add()).toHaveFocus();

    act(() => add().blur());
    fireEvent.click(add(), { detail: 1 });
    await flush();
    fireEvent.pointerDown(screen.getByText("elsewhere"));
    await flush();
    expect(isOpen()).toBe(false);
    expect(add()).toHaveFocus();
  });

  it("keeps the second press of a double click on a row from what opens", async () => {
    await openOn();
    fireEvent.click(row("아이디어"), { detail: 1, clientX: 120, clientY: 90 });
    await flush();
    const behind = vi.fn();
    screen.getByText("elsewhere").addEventListener("pointerdown", behind);
    fireEvent.pointerDown(screen.getByText("elsewhere"), { clientX: 121, clientY: 90 });
    expect(behind).not.toHaveBeenCalled();
    fireEvent.pointerDown(screen.getByText("elsewhere"), { clientX: 400, clientY: 90 });
    expect(behind).toHaveBeenCalledOnce();
  });

  it("closes by the + itself, for a screen reader's press", async () => {
    await openOn();
    fireEvent.click(document.querySelector("[data-app-role=add-button]")!, { detail: 0 });
    await flush();
    expect(isOpen()).toBe(false);
  });

  it.each([
    ["the page", () => (route.pathname = "/trash")],
    ["the task window in the address", () => (route.bit = "b")],
  ])("goes with %s, in the same drawing", async (_, move) => {
    await openOn();
    seen.length = 0;
    move();
    redraw();
    expect(seen).toEqual([false]);
    await flush();
    expect(store().activeOverlay).toBeNull();
    fireEvent.click(add(), { detail: 1 });
    await flush();
    expect(isOpen()).toBe(true);
  });

  it("leaves the focus to what has it, or will take it", async () => {
    for (const taken of [
      () => screen.getByText("elsewhere").focus(),
      () => enterGrid(null, "x"),
      () => wantWindowFocus("b", "window"),
    ]) {
      await openOn();
      act(() => {
        store().closeAll();
      });
      act(taken);
      await flush();
      expect(add()).not.toHaveFocus();
      cleanup();
      dropGridEntry(null);
      takeWindowFocus(null);
    }
  });

  it("goes with the account's frame", async () => {
    const { unmount } = await openOn();
    unmount();
    expect(store().activeOverlay).toBeNull();
  });

  it("leaves an overlay that took its place", async () => {
    const { unmount } = await openOn();
    act(() => store().openIdeaWindow(null));
    unmount();
    expect(store().activeOverlay).toBe("scratch");
  });

  it("closes first for Cmd+K, and the + gets the focus back from the launcher", async () => {
    await openOn();
    fireEvent.keyDown(document.activeElement!, { key: "k", metaKey: true });
    await waitFor(() => expect(store().activeOverlay).toBe("launcher"));
    expect(isOpen()).toBe(false);
    expect(store().launcher.opener).toBe(add());
  });

  it("closes before a toast's 열기 goes on", async () => {
    await openOn();
    route.push.mockImplementation(() => expect(isOpen()).toBe(false));
    fireEvent.click(document.querySelectorAll("button")[2]);
    await waitFor(() => expect(route.push).toHaveBeenCalledWith("/grid/level-0"));
    // The rail stays, and the Grid takes only a free focus.
    expect(document.body).toHaveFocus();
    expect(store().activeOverlay).toBeNull();
  });
});
