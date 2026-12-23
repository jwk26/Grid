import "@testing-library/jest-dom/vitest";
import { act, cleanup, createEvent, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLocaleStore } from "@/stores/locale-store";
import type { Bit, Node } from "@/types";
import { BitCard } from "./bit-card";
import { EditNodeDialog } from "./edit-node-dialog";
import { ItemMenuRows } from "./item-menu";
import { NodeCard } from "./node-card";

const store = vi.hoisted(() => ({ archiveNode: vi.fn(), updateBit: vi.fn(), promoteBitToNode: vi.fn() }));
const moveToTrash = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/datastore", () => ({ getDataStore: () => Promise.resolve(store) }));
vi.mock("@/hooks/use-move-to-trash", () => ({ useMoveToTrash: () => moveToTrash }));
vi.mock("@/lib/feedback/toast", () => ({ showToastIn: vi.fn() }));

const base = { icon: "Folder", deadline: null, deadlineAllDay: false, mtime: 1, createdAt: 1, x: 0, y: 0, deletedAt: null, archivedAt: null, version: 1, pastDeadlineDismissed: false };
const node = { ...base, id: "n1", title: "개발", color: "red", parentId: null, level: 0, systemRole: null, hiddenFromGrid: false, favoriteOrder: null } as Node;
const bit = { ...base, id: "b1", title: "보고서", description: "", priority: null, status: "active", parentId: "n1" } as Bit;

const onClick = vi.fn();
const onEdit = vi.fn();
const outer = { onClick: vi.fn(), onMouseDown: vi.fn(), onTouchStart: vi.fn(), onKeyDown: vi.fn(), onContextMenu: vi.fn() };

function nodeCard(over: Partial<Node> = {}) {
  render(
    <div {...outer}>
      <NodeCard menu={{ onEdit }} node={{ ...node, ...over }} onClick={onClick} />
    </div>,
  );
  return screen.getByRole("button", { name: over.title ?? "개발" });
}

function bitCard(over: Partial<Bit> = {}, parentLevel = 0) {
  render(
    <div {...outer}>
      <BitCard aria-label="card" bit={{ ...bit, ...over }} chunkStats={{ completed: 0, total: 0 }} menu={{ onEdit, parentLevel }} onClick={onClick} parentColor="red" />
    </div>,
  );
  return screen.getByRole("button", { name: "card" });
}

const more = () => screen.getByRole("button", { name: /^Menu for/, hidden: true });
const rightClick = (card: HTMLElement) => fireEvent.contextMenu(card, { clientX: 40, clientY: 30 });
const pressMore = () => fireEvent.pointerDown(more(), { button: 0, ctrlKey: false, pointerType: "mouse" });
const rows = () => within(screen.getByRole("menu")).getAllByRole("menuitem").map((row) => row.querySelector("kbd") ? row.textContent!.replace(/[↵⌫]$/, "") : row.textContent);
const press = (name: string) => act(async () => void fireEvent.click(screen.getByRole("menuitem", { name })));

beforeEach(() => {
  useLocaleStore.setState({ language: "ko" });
  store.updateBit.mockResolvedValue(undefined);
  store.archiveNode.mockResolvedValue(undefined);
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("opening", () => {
  it("opens the same rows by right-click and by the …, never the browser's menu", () => {
    const card = nodeCard();
    const event = createEvent.contextMenu(card, { clientX: 40, clientY: 30 });
    fireEvent(card, event);
    expect(event.defaultPrevented).toBe(true);
    const byPointer = rows();
    expect(byPointer).toEqual(["열기", "수정", "아카이브로 이동", "휴지통으로 이동"]);
    // Opened by the pointer, the … shows but is not pressed.
    expect(more()).not.toHaveAttribute("data-pressed");
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(screen.queryByRole("menu")).toBeNull();

    pressMore();
    expect(rows()).toEqual(byPointer);
    expect(more()).toHaveAttribute("data-pressed");
  });

  it("gives a built-in Node the Open row alone", () => {
    rightClick(nodeCard({ systemRole: "inbox" }));
    expect(rows()).toEqual(["열기"]);
  });

  it("keeps the …'s name in the screen language while the menu speaks the device's", () => {
    nodeCard();
    expect(more()).toHaveAccessibleName("Menu for '개발'");
    act(() => useLocaleStore.setState({ language: "en" }));
    pressMore();
    expect(rows()).toEqual(["Open", "Edit", "Move to Archive", "Move to Trash"]);
  });

  it.each(["touch", "pen"])("does not open by Radix's own hold of a %s", (pointerType) => {
    vi.useFakeTimers();
    const card = nodeCard();
    fireEvent.pointerDown(card, { pointerType, button: 0 });
    act(() => void vi.advanceTimersByTime(2000));
    vi.useRealTimers();
    expect(screen.queryByRole("menu")).toBeNull();
  });

  it("does not leave a card hot after a touch", () => {
    const card = nodeCard();
    fireEvent.pointerEnter(card.parentElement!, { pointerType: "touch" });
    expect(card).not.toHaveAttribute("data-hot");
  });

  it("keeps a press on the … away from the card and its drag", () => {
    nodeCard();
    fireEvent.mouseDown(more());
    fireEvent.touchStart(more());
    fireEvent.click(more());
    expect(outer.onMouseDown).not.toHaveBeenCalled();
    expect(outer.onTouchStart).not.toHaveBeenCalled();
    expect(outer.onClick).not.toHaveBeenCalled();
  });

  it("gives an Explorer Bit no menu, even when it is handed one", () => {
    render(<BitCard bit={bit} chunkStats={{ completed: 0, total: 0 }} menu={{ onEdit, parentLevel: 0 }} onClick={onClick} parentColor="red" presentation="inbox-explorer" />);
    expect(screen.queryByRole("button", { name: /^Menu for/ })).toBeNull();
  });

  it("keeps the card hot over the … and while its menu is open", () => {
    const card = nodeCard();
    expect(card).not.toHaveAttribute("data-hot");
    fireEvent.pointerEnter(card.parentElement!, { pointerType: "mouse" });
    expect(card).toHaveAttribute("data-hot");
    pressMore();
    fireEvent.pointerLeave(card.parentElement!, { pointerType: "mouse" });
    expect(card).toHaveAttribute("data-hot");
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(card).not.toHaveAttribute("data-hot");
  });
});

describe("closing", () => {
  it("returns focus on Esc to the … that opened it, or to the card", async () => {
    const card = nodeCard();
    pressMore();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    await waitFor(() => expect(more()).toHaveFocus());
    rightClick(card);
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    await waitFor(() => expect(card).toHaveFocus());
  });
});

describe("rows", () => {
  it("runs Open and Edit once focus is back on the card, so what opens can take it", async () => {
    const card = nodeCard();
    let focused: Element | null = null;
    onEdit.mockImplementationOnce(() => void (focused = document.activeElement));
    rightClick(card);
    await press("수정");
    await waitFor(() => expect(onEdit).toHaveBeenCalledOnce());
    expect(focused).toBe(card);
    rightClick(card);
    await press("열기");
    await waitFor(() => expect(onClick).toHaveBeenCalledOnce());
  });

  it("archives a Node and moves it to Trash", async () => {
    const card = nodeCard();
    rightClick(card);
    await press("아카이브로 이동");
    expect(store.archiveNode).toHaveBeenCalledWith("n1");
    rightClick(card);
    await press("휴지통으로 이동");
    expect(moveToTrash).toHaveBeenCalledWith({ id: "n1", type: "node" });
  });

  it.each([
    ["active", "완료로 표시", "complete"],
    ["complete", "완료 취소", "active"],
  ] as const)("an %s Bit: %s", async (status, label, next) => {
    rightClick(bitCard({ status }));
    expect(rows()).toEqual(["열기", "수정", label, "프로젝트로 올리기", "휴지통으로 이동"]);
    await press(label);
    expect(store.updateBit).toHaveBeenCalledWith("b1", { status: next });
  });

  it.each([
    ["a long title", { title: "가".repeat(101) }, 0, "제목을 100자 이하로 줄여 주세요"],
    ["a level 2 Node", {}, 2, "이미 가장 깊은 층이에요"],
  ])("dims Promote for %s: it takes focus, says why and runs nothing", async (_, over, level, reason) => {
    rightClick(bitCard(over, level));
    const row = screen.getByRole("menuitem", { name: "프로젝트로 올리기" });
    expect(row).toHaveAccessibleDescription(reason);
    act(() => row.focus());
    expect(row).toHaveFocus();
    await act(async () => {
      fireEvent.click(row);
      fireEvent.keyDown(row, { key: "Enter" });
    });
    expect(store.promoteBitToNode).not.toHaveBeenCalled();
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("keeps the card busy until a promotion is answered: the loader in the …, and no menu", async () => {
    let answer!: (value: unknown) => void;
    store.promoteBitToNode.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const card = bitCard();
    rightClick(card);
    await press("프로젝트로 올리기");
    expect(screen.queryByRole("menu")).toBeNull();
    expect(more()).toHaveAttribute("aria-busy", "true");
    expect(await within(more()).findByRole("img", { hidden: true })).toBeInTheDocument();

    const event = createEvent.contextMenu(card);
    fireEvent(card, event);
    expect(event.defaultPrevented).toBe(true);
    pressMore();
    expect(screen.queryByRole("menu")).toBeNull();

    await act(async () => answer({ id: "n2" }));
    expect(more()).not.toHaveAttribute("aria-busy");
  });

  it("runs no row by the release of the press that opened the menu", async () => {
    const card = nodeCard();
    const row = () => screen.getByRole("menuitem", { name: "휴지통으로 이동" });
    rightClick(card);
    await act(async () => void fireEvent.pointerUp(row(), { button: 2 }));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    pressMore();
    await act(async () => void fireEvent.pointerUp(row(), { button: 0 }));
    expect(moveToTrash).not.toHaveBeenCalled();
  });

  it("gives a held key one effect: it opens the menu, or runs one row, and its repeats do nothing", async () => {
    nodeCard();
    more().focus();
    const key = (type: "keyDown" | "keyUp", repeat = false) =>
      act(async () => void fireEvent[type](document.activeElement!, { key: "Enter", repeat }));
    await key("keyDown");
    const [first] = screen.getAllByRole("menuitem");
    act(() => first.focus());
    await key("keyDown", true);
    expect(screen.getByRole("menu")).toBeInTheDocument();
    await key("keyUp");

    act(() => screen.getByRole("menuitem", { name: "아카이브로 이동" }).focus());
    await key("keyDown");
    expect(store.archiveNode).toHaveBeenCalledOnce();
    await waitFor(() => expect(more()).toHaveFocus());
    await key("keyDown", true);
    expect(screen.queryByRole("menu")).toBeNull();
    await key("keyUp");
    await key("keyDown");
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("lets the … take no press under a menu opened at the pointer", () => {
    rightClick(nodeCard());
    expect(more().style.pointerEvents).toBe("none");
    fireEvent.keyDown(screen.getByRole("menu"), { key: "Escape" });
    expect(more().style.pointerEvents).toBe("");
  });

  it("lets no event of an open menu reach the card or the Grid behind it", async () => {
    pressMoreOn(bitCard());
    vi.clearAllMocks();
    const row = screen.getByRole("menuitem", { name: "완료로 표시" });
    fireEvent.mouseDown(row);
    fireEvent.keyDown(row, { key: "Delete" });
    const event = createEvent.contextMenu(row);
    fireEvent(row, event);
    expect(event.defaultPrevented).toBe(true);
    expect(screen.getAllByRole("menu")).toHaveLength(1);
    await press("완료로 표시");
    for (const handler of Object.values(outer)) expect(handler).not.toHaveBeenCalled();
    expect(onClick).not.toHaveBeenCalled();
  });
});

function pressMoreOn(card: HTMLElement) {
  pressMore();
  return card;
}

it("gives the focus back to the card when the Edit Node dialog closes", async () => {
  function Host() {
    const [open, setOpen] = useState(false);
    const [opener, setOpener] = useState<HTMLElement | null>(null);
    const edit = () => {
      setOpener(document.activeElement as HTMLElement);
      setOpen(true);
    };
    return (
      <>
        <NodeCard menu={{ onEdit: edit }} node={node} onClick={onClick} />
        <EditNodeDialog level={0} node={node} onOpenChange={setOpen} open={open} opener={opener} />
      </>
    );
  }
  render(<Host />);
  const card = screen.getByRole("button", { name: "개발" });
  rightClick(card);
  await press("수정");
  const dialog = await screen.findByRole("dialog");
  await waitFor(() => expect(dialog).toContainElement(document.activeElement as HTMLElement));
  fireEvent.keyDown(dialog, { key: "Escape" });
  await waitFor(() => expect(card).toHaveFocus());
});

it("draws a trashed item's rows, Delete permanently in danger red, without a Grid key", () => {
  render(
    <DropdownMenu open>
      <DropdownMenuTrigger>…</DropdownMenuTrigger>
      <DropdownMenuContent>
        <RedrawnScreen>
          <ItemMenuRows Item={DropdownMenuItem} Separator={DropdownMenuSeparator} onRun={vi.fn()} subject={{ kind: "trashed" }} />
        </RedrawnScreen>
      </DropdownMenuContent>
    </DropdownMenu>,
  );
  const drawn = screen.getAllByRole("menuitem");
  expect(drawn.map((row) => [row.textContent, row.dataset.variant])).toEqual([["복원", undefined], ["영구 삭제", "danger"]]);
  expect(screen.getAllByRole("separator")).toHaveLength(1);
});
