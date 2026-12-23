import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { promoteBit } from "@/hooks/use-promote-bit";
import { takeWindowFocus } from "@/lib/bit-window-focus";
import { useLocaleStore } from "@/stores/locale-store";
import type { Bit, Node } from "@/types";
import { NodeGridBody } from "./node-grid-body";

// What the Grid hands to its cards' menus (Phase 60, Task 287): the pieces have their own tests.

const push = vi.hoisted(() => vi.fn());
const grid = vi.hoisted(() => ({ nodes: [] as unknown[], bits: [] as unknown[], isLoading: false }));
const store = vi.hoisted(() => ({ promoteBitToNode: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: () => "/grid/p", useSearchParams: () => new URLSearchParams(window.location.search), useRouter: () => ({ push }) }));
vi.mock("@/hooks/use-grid-data", () => ({ useGridData: () => grid }));
vi.mock("@/hooks/use-aging-inputs", () => ({ useAgingInputs: () => new Map() }));
vi.mock("@/lib/db/datastore", () => ({ getDataStore: () => Promise.resolve(store) }));
vi.mock("@/components/layout/add-flow-context", () => ({ useAddFlow: () => ({ openAddAtCell: vi.fn() }) }));

const base = { icon: "Folder", deadline: null, deadlineAllDay: false, mtime: 1, createdAt: 1, x: 0, y: 0, deletedAt: null, archivedAt: null, version: 1, pastDeadlineDismissed: false };
const node = (over: Partial<Node>) => ({ ...base, id: "p", title: "부모", color: "red", parentId: null, level: 0, systemRole: null, hiddenFromGrid: false, favoriteOrder: null, ...over }) as Node;
const bit = { ...base, id: "b1", title: "보고서", description: "", priority: null, status: "active", parentId: "p", x: 5 } as Bit;

const show = (level = 0) => render(<NodeGridBody node={node({ level })} nodeId="p" />);
const bitCard = () => screen.getByText("보고서").closest<HTMLElement>("[data-grid-item]")!;
const choose = async (card: HTMLElement, name: string) => {
  // Without the press, a `contextmenu` is the keyboard's.
  fireEvent.pointerDown(card, { button: 2 });
  fireEvent.contextMenu(card);
  await act(async () => void fireEvent.click(screen.getByRole("menuitem", { name })));
};

beforeEach(() => {
  useLocaleStore.setState({ language: "ko" });
  Object.assign(grid, { nodes: [node({ id: "n1", title: "디자인", parentId: "p", level: 1 })], bits: [bit] });
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

it.each([
  [1, null],
  [2, "이미 가장 깊은 층이에요"],
])("offers Promote by the level of the Node whose Grid it is: %i", async (level, reason) => {
  show(level);
  fireEvent.contextMenu(bitCard());
  const row = await screen.findByRole("menuitem", { name: "프로젝트로 올리기" });
  if (reason === null) expect(row).not.toHaveAttribute("data-dim");
  else expect(row).toHaveAccessibleDescription(reason);
});

it("opens a Bit's window by Edit with the wish to focus its title, and by Open without it", async () => {
  show();
  await choose(bitCard(), "수정");
  await waitFor(() => expect(push).toHaveBeenCalledWith("/grid/p?bit=b1"));
  expect(takeWindowFocus("b1")?.opener).toBe(bitCard());
  await choose(bitCard(), "열기");
  await waitFor(() => expect(push).toHaveBeenCalledTimes(2));
  expect(takeWindowFocus("b1")).toBeNull();
});

it("does not drag a Bit whose promotion waits for its answer", async () => {
  let answer!: () => void;
  store.promoteBitToNode.mockReturnValue(new Promise<void>((resolve) => (answer = resolve)));
  show();
  expect(bitCard()).toHaveAttribute("aria-disabled", "false");
  let promoted!: Promise<boolean>;
  await act(async () => void (promoted = promoteBit(bit)));
  expect(bitCard()).toHaveAttribute("aria-disabled", "true");
  await act(async () => {
    answer();
    await promoted;
  });
  expect(bitCard()).toHaveAttribute("aria-disabled", "false");
});

it("gives the focus back to the Node's card when its dialog closes", async () => {
  show();
  const card = document.querySelector<HTMLElement>("[data-triage-role=explorer-card-node]")!;
  await choose(card, "수정");
  fireEvent.keyDown(await screen.findByRole("dialog"), { key: "Escape" });
  await waitFor(() => expect(card.closest("[data-grid-stop]")).toHaveFocus());
});

it("leaves the focus where the user has gone by the time that dialog has closed", async () => {
  render(<button type="button">elsewhere</button>);
  show();
  await choose(document.querySelector<HTMLElement>("[data-triage-role=explorer-card-node]")!, "수정");
  fireEvent.keyDown(await screen.findByRole("dialog"), { key: "Escape" });
  const elsewhere = screen.getByText("elsewhere");
  act(() => elsewhere.focus());
  await act(() => new Promise((done) => setTimeout(done, 20)));
  expect(elsewhere).toHaveFocus();
});
