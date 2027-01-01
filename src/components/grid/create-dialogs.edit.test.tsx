import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { EditedItem } from "@/components/item-window/item-form";
import type { EditOutcome } from "@/hooks/use-edit-item";
import { onRedraw, redraw, useRedraw } from "@/hooks/redraw-test-utils";
import { PROJECT_COLORS } from "@/lib/constants/color-palette";
import { baseEntities } from "@/lib/db/boundary-cases";
import { DeadlineConflictError, WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { leaveOpenWindow } from "@/lib/open-window";
import { agree } from "@/lib/utils/deadline-question";
import { useLocaleStore } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import type { Bit, Node } from "@/types";
import { CreateDialogs } from "./create-dialogs";

// The host in its edit form (SPEC Create and edit windows, Editing), with the real window in Korean.

const page = vi.hoisted(() => ({ path: "/grid/work", search: "" }));
const world = vi.hoisted(() => ({ nodes: {} as Record<string, unknown>, bits: {} as Record<string, unknown> }));
const full = vi.hoisted(() => ({ ids: [] as unknown[] }));
const save = vi.hoisted(() => vi.fn());
const tellMoved = vi.hoisted(() => vi.fn());
const late = vi.hoisted(() => ({ reportLateEditRefusal: vi.fn(), showEditFailed: vi.fn() }));
const connection = vi.hoisted(() => ({ isOffline: false }));
const reportOfflineWrite = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ usePathname: () => (useRedraw(), page.path), useSearchParams: () => (useRedraw(), new URLSearchParams(page.search)) }));
vi.mock("@/hooks/use-node", async (original) => ({
  ...(await original<object>()),
  useRoutedNode: (id: string) => {
    useRedraw();
    const node = world.nodes[id];
    return node === undefined ? { status: "missing", node: null } : { status: "found", node };
  },
}));
vi.mock("@/lib/db/datastore", () => ({
  liveRead: (read: (store: object) => Promise<unknown>) => ({
    subscribe: ({ next }: { next: (value: unknown) => void }) => {
      const live = (all: Record<string, unknown>) => Object.values(all).filter((one) => (one as Node).deletedAt === null && (one as Node).archivedAt === null);
      const store = {
        getAllActiveNodes: async () => live(world.nodes), getAllActiveBits: async () => live(world.bits),
        getNode: async (id: string) => world.nodes[id], getBit: async (id: string) => world.bits[id], getChunks: async () => [],
      };
      const run = () => void read(store).then(next);
      run();
      return { unsubscribe: onRedraw(run) };
    },
  }),
}));
vi.mock("@/lib/launcher-open", async (original) => ({ ...(await original<object>()), dropUnseenAnswers: vi.fn() }));
vi.mock("@/hooks/use-grid-full", () => ({ useIsGridFull: (id: unknown) => (useRedraw(), id !== undefined && full.ids.includes(id)) }));
vi.mock("@/hooks/use-first-color", () => ({ useFirstColor: () => "hsl(16, 65%, 65%)" }));
vi.mock("@/hooks/use-create-item", () => ({ useCreateItem: () => vi.fn() }));
vi.mock("@/hooks/use-edit-item", () => ({ useEditItem: () => ({ save, tellMoved }) }));
vi.mock("@/lib/db/connection", () => ({ getConnectionMonitor: () => ({ isOffline: () => connection.isOffline }) }));
vi.mock("@/lib/feedback/offline-write", () => ({ reportOfflineWrite }));
vi.mock("@/lib/feedback/create-refusal", async (original) => ({ ...(await original<object>()), ...late }));

const NOW = new Date(2026, 10, 14, 10);
const day = (date: number) => ({ deadline: new Date(2026, 10, date).getTime(), deadlineAllDay: true });
/** The yes to a deadline of `parentId` up to that day. */
const agreed = (parentId: string, date: number) => agree(day(date), { id: parentId, ...day(date) });
const none = { deadline: null, deadlineAllDay: false };
const work: Node = { ...baseEntities.node, id: "work", title: "Work", level: 0, ...day(16) };
const trip: Node = { ...work, id: "trip", title: "여행", x: 3, ...none };
const site: Node = { ...work, id: "site", title: "사이트", parentId: "work", level: 1, icon: "OldIcon", color: "hsl(17, 60%, 60%)", ...none };
const milk: Bit = { ...baseEntities.bit, id: "milk", title: "우유", description: "두 통", parentId: "work", priority: "mid", status: "active", x: 9, y: 0, ...none };

const settle = (run: () => void = () => {}) =>
  act(async () => {
    run();
    for (let tick = 0; tick < 12; tick += 1) await Promise.resolve();
  });
const change = async (run: () => void) => {
  run();
  await settle(redraw);
};
const edit = (item: EditedItem) => settle(() => useQuickCaptureStore.getState().openEditWindow(item));
const editTask = (more: Partial<Bit> = {}) => {
  world.bits.milk = { ...milk, ...more };
  return edit({ kind: "bit", ...milk, ...more });
};
const editProject = (more: Partial<Node> = {}) => {
  world.nodes.site = { ...site, ...more };
  return edit({ kind: "node", ...site, ...more });
};
const dialog = () => screen.queryByRole("dialog");
const question = () => screen.queryByRole("alertdialog");
const title = () => screen.getByLabelText<HTMLTextAreaElement>("제목");
const type = (value: string) => fireEvent.change(title(), { target: { value } });
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const press = (name: string | RegExp) => settle(() => void fireEvent.click(button(name)));
/** A suggested day, from the list under the date. Today is a Saturday, whose next one is a week away. */
const pick = async (day: "오늘" | "다음 주말") => {
  await settle(() => void fireEvent.click(document.querySelector('[data-slot="deadline-pill"]')!));
  await settle(() => void fireEvent.click(screen.getByRole("menuitemradio", { name: new RegExp(`^${day}`) })));
};
const answer = (name: string) => settle(() => void fireEvent.click(within(question()!).getByRole("button", { name })));
const enter = () => settle(() => void fireEvent.keyDown(title(), { key: "Enter" }));
const escape = () => settle(() => void fireEvent.keyDown(document.activeElement ?? document.body, { key: "Escape" }));
const choose = (name: string) => settle(() => void fireEvent.click(screen.getAllByRole("option", { name: new RegExp(`^${name}`) })[0]));
const parentTo = async (name: string) => {
  await press("변경");
  await choose(name);
};
const sent = () => save.mock.calls.map(([request]) => {
  const { isOpen, ...rest } = request;
  expect(isOpen).toBeTypeOf("function");
  return rest;
});
const refuse = (error: unknown) => save.mockResolvedValueOnce({ outcome: "refused", error } satisfies EditOutcome);
/** A save whose answer the test gives. */
const held = () => {
  let give!: (outcome: EditOutcome) => Promise<void>;
  save.mockReturnValueOnce(new Promise<EditOutcome>((resolve) => (give = (outcome) => settle(() => resolve(outcome)))));
  return (outcome: EditOutcome) => give(outcome);
};

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  Object.assign(page, { path: "/grid/work", search: "" });
  Object.assign(connection, { isOffline: false });
  world.nodes = { work, trip, site };
  world.bits = { milk };
  full.ids = [];
  useLocaleStore.setState({ language: "ko" });
  save.mockResolvedValue({ outcome: "saved" } satisfies EditOutcome);
  render(<StrictMode><CreateDialogs /></StrictMode>);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.clearAllMocks();
  useQuickCaptureStore.setState({ activeOverlay: null, createDialog: null });
});

describe("the window of an edit", () => {
  it("names the item's kind in place of the toggle, with the task's values and no line for what it does not show", async () => {
    await editTask();
    expect(dialog()).toHaveAccessibleName("할 일 수정");
    expect(title()).toHaveValue("우유");
    expect(title()).toHaveFocus();
    expect(screen.getByText("Work")).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "보통" })).toBeChecked();
    expect(screen.queryByRole("radio", { name: "프로젝트" })).toBeNull();
    expect(screen.queryByText("↵ 만들기")).toBeNull();
    expect(button("저장")).not.toHaveAttribute("aria-disabled", "true");
  });
  it("shows a project's fields, its unknown icon as Folder, and no line of where it goes", async () => {
    page.path = "/";
    await editProject();
    expect(dialog()).toHaveAccessibleName("프로젝트 수정");
    expect(button("아이콘: 폴더")).toBeInTheDocument();
    expect(screen.queryByText("상위 프로젝트")).toBeNull();
    expect(screen.getByRole("group", { name: "마감일" })).toBeInTheDocument();
  });
  it("shows the deadline of a project on Home, which can be changed without a question and cleared", async () => {
    await edit({ kind: "node", ...work });
    expect(button("11월 16일")).toBeInTheDocument();
    await pick("다음 주말");
    expect(question()).toBeNull();
    await press("저장");
    expect(sent()).toEqual([{ kind: "node", id: "work", changes: { deadline: day(21).deadline, deadlineAllDay: true }, agreement: null, pull: null }]);
    save.mockClear();
    await edit({ kind: "node", ...work });
    await press("마감 지우기");
    await press("저장");
    expect(sent()).toEqual([{ kind: "node", id: "work", changes: none, agreement: null, pull: null }]);
  });
  it("says over the limit that it cannot be saved", async () => {
    await editTask();
    type("가".repeat(208));
    expect(screen.getByText("제목은 200자까지 쓸 수 있어요")).toBeInTheDocument();
    expect(button("저장")).toHaveAttribute("aria-disabled", "true");
    type("가".repeat(200));
    expect(screen.queryByText(/자까지 쓸 수 있어요/)).toBeNull();
    expect(button("저장")).not.toHaveAttribute("aria-disabled", "true");
  });
});

describe("what is saved", () => {
  it("is the changed title alone, by Enter", async () => {
    await editTask();
    type("두유");
    await enter();
    expect(sent()).toEqual([{ kind: "bit", id: "milk", changes: { title: "두유" }, agreement: null, pull: null }]);
    expect(dialog()).toBeNull();
  });
  it("is nothing when nothing was changed, also offline", async () => {
    connection.isOffline = true;
    await editTask();
    await press("저장");
    expect(save).not.toHaveBeenCalled();
    expect(reportOfflineWrite).not.toHaveBeenCalled();
    expect(dialog()).toBeNull();
  });
  it("leaves a title that another tab changed meanwhile", async () => {
    await editProject();
    await change(() => (world.nodes.site = { ...site, title: "새 이름", version: site.version + 1 }));
    await settle(() => void fireEvent.click(screen.getByRole("radio", { name: "색 4" })));
    await press("저장");
    expect(sent()).toEqual([{ kind: "node", id: "site", changes: { color: PROJECT_COLORS[3] }, agreement: null, pull: null }]);
  });
  it("stays allowed in a full Grid, and the item's own project can be chosen again", async () => {
    full.ids = ["work"];
    await editTask();
    await parentTo("Work");
    expect(screen.queryByText(/빈 칸이 없어요/)).toBeNull();
    type("두유");
    await press("저장");
    expect(sent()[0].changes).toEqual({ title: "두유" });
  });
  it("is held back by a chosen project that is full", async () => {
    await editTask();
    await parentTo("여행");
    await change(() => (full.ids = ["trip"]));
    expect(screen.getByText("빈 칸이 없어요. 다른 프로젝트를 골라 주세요.")).toBeInTheDocument();
    await press("저장");
    expect(save).not.toHaveBeenCalled();
  });
  it("moves the task with its other changes", async () => {
    await editTask();
    type("두유");
    await parentTo("여행");
    await press("저장");
    expect(sent()).toEqual([{ kind: "bit", id: "milk", changes: { title: "두유", parentId: "trip" }, agreement: null, pull: null }]);
  });
  it("sends once for two presses", async () => {
    const give = held();
    await editTask();
    type("두유");
    await enter();
    await enter();
    await give({ outcome: "saved" });
    expect(save).toHaveBeenCalledOnce();
  });
});

// 수정 pressed again while the save before it is on its way: the card shows what was sent, not what is stored.
describe("an item whose earlier save is refused under the window", () => {
  const editSent = async (more: Partial<Bit>) => {
    await editTask(more);
    await change(() => (world.bits.milk = milk));
  };
  it("still sends the title that the window shows", async () => {
    await editSent({ title: "두유" });
    expect(title()).toHaveValue("두유");
    await press("저장");
    expect(sent()).toEqual([{ kind: "bit", id: "milk", changes: { title: "두유" }, agreement: null, pull: null }]);
  });
  it("sends it with another change made here", async () => {
    await editSent({ title: "두유" });
    await settle(() => void fireEvent.click(screen.getByRole("radio", { name: "높음" })));
    await press("저장");
    expect(sent()[0].changes).toEqual({ title: "두유", priority: "high" });
  });
  it("asks before it is lost", async () => {
    await editSent({ title: "두유" });
    await escape();
    expect(question()).not.toBeNull();
  });
  it("sends a project's name too", async () => {
    await editProject({ title: "새 이름" });
    await change(() => (world.nodes.site = site));
    await press("저장");
    expect(sent()[0].changes).toEqual({ title: "새 이름" });
  });
  it("sends nothing when that save was made", async () => {
    await editTask({ title: "두유" });
    await change(() => (world.bits.milk = { ...milk, title: "두유", version: milk.version + 1 }));
    await press("저장");
    expect(save).not.toHaveBeenCalled();
    expect(dialog()).toBeNull();
  });
  it("sends what was typed here after a refused save of its own, once", async () => {
    const give = held();
    await editTask();
    type("두유");
    await press("저장");
    await change(() => (world.bits.milk = { ...milk, title: "두유" }));
    await give({ outcome: "refused", error: new WriteRejectedError("no", { code: "cell_taken" }) });
    await change(() => (world.bits.milk = milk));
    await press("저장");
    expect(sent()[1].changes).toEqual({ title: "두유" });
  });
});

describe("an item that changes in another tab", () => {
  it("is followed to its new project, and not moved back", async () => {
    await editTask();
    await change(() => (world.bits.milk = { ...milk, parentId: "trip", version: milk.version + 1 }));
    expect(screen.getByText("여행")).toBeInTheDocument();
    type("두유");
    await press("저장");
    expect(sent()[0].changes).toEqual({ title: "두유" });
  });
  it("is followed also after its own project was chosen again", async () => {
    await editTask();
    await parentTo("여행");
    await parentTo("Work");
    await change(() => (world.bits.milk = { ...milk, parentId: "trip", version: milk.version + 1 }));
    type("두유");
    await press("저장");
    expect(sent()[0].changes).toEqual({ title: "두유" });
  });
  it("closes the window when it is not there any more, as after its promotion", async () => {
    await editTask();
    type("두유");
    await change(() => delete world.bits.milk);
    expect(dialog()).toBeNull();
    expect(question()).toBeNull();
  });
  it.each([["Trash", { deletedAt: 1 }], ["Archive", { archivedAt: 1 }]])("closes the window without a question when it goes to %s", async (_place, gone) => {
    await editTask();
    type("두유");
    await change(() => (world.bits.milk = { ...milk, ...gone }));
    expect(dialog()).toBeNull();
    expect(question()).toBeNull();
    expect(useQuickCaptureStore.getState().createDialog).toBeNull();
  });
  it("loses the chosen project alone when that goes away: the list opens and nothing is saved", async () => {
    await editTask();
    await parentTo("여행");
    await change(() => (world.nodes.trip = { ...trip, deletedAt: 1 }));
    expect(screen.getByRole("combobox")).toBeInTheDocument();
    type("두유");
    await enter();
    expect(save).not.toHaveBeenCalled();
    await choose("Work");
    await press("저장");
    expect(sent()[0].changes).toEqual({ title: "두유" });
  });
});

describe("the parent's deadline", () => {
  const LATER = "함께 조정";
  it("is asked about when the date is changed, and moved in the same save", async () => {
    await editTask();
    await pick("다음 주말");
    expect(question()).not.toBeNull();
    await answer("취소");
    await press("저장");
    expect(save).not.toHaveBeenCalled();
    await editTask();
    await pick("다음 주말");
    await answer(LATER);
    await press("저장");
    expect(sent()).toEqual([{ kind: "bit", id: "milk", changes: { deadline: day(21).deadline, deadlineAllDay: true }, agreement: agreed("work", 21), pull: null }]);
  });
  it("is not what is asked about for the tasks inside a project whose date moves before theirs", async () => {
    world.bits.inside = { ...milk, id: "inside", parentId: "site", ...day(15) };
    await editProject(day(16));
    await pick("오늘");
    expect(question()).toHaveAttribute("data-kind", "pull");
    await answer("'사이트'만 조정");
    await press("저장");
    expect(sent()).toEqual([{ kind: "node", id: "site", changes: { deadline: day(14).deadline, deadlineAllDay: true }, agreement: null, pull: { due: day(14), rows: [] } }]);
  });
  it("is not asked about when only the title of a later item changes", async () => {
    await editProject(day(20));
    type("사이트 2");
    await press("저장");
    expect(question()).toBeNull();
    expect(sent()).toEqual([{ kind: "node", id: "site", changes: { title: "사이트 2" }, agreement: null, pull: null }]);
  });
  it("is asked about for another project, by the date the task has now", async () => {
    world.nodes.trip = { ...trip, ...day(18) };
    await editTask();
    await change(() => (world.bits.milk = { ...milk, ...day(20), version: milk.version + 1 }));
    await parentTo("여행");
    expect(within(question()!).getAllByRole("definition").map(({ textContent }) => textContent)).toEqual(["2026년 11월 20일", "2026년 11월 18일 → 2026년 11월 20일"]);
    await answer(LATER);
    await press("저장");
    expect(sent()).toEqual([{ kind: "bit", id: "milk", changes: { parentId: "trip" }, agreement: agreed("trip", 20), pull: null }]);
  });
  it("gives the own project back by 취소, which then follows the item again", async () => {
    world.nodes.trip = { ...trip, ...day(18) };
    await editTask(day(20));
    await parentTo("여행");
    await answer("취소");
    expect(screen.getByText("Work")).toBeInTheDocument();
    await press("저장");
    expect(save).not.toHaveBeenCalled();
  });
  it("is asked about when the server refuses, and the answer goes on with the save", async () => {
    await editTask();
    await change(() => (world.nodes.work = { ...work, ...none }));
    await pick("다음 주말");
    refuse(new DeadlineConflictError("child_exceeds_parent", ["milk"]));
    await press("저장");
    expect(question()).toBeNull();
    await change(() => (world.nodes.work = work));
    expect(question()).not.toBeNull();
    await answer(LATER);
    expect(sent()[1]).toMatchObject({ agreement: agreed("work", 21) });
    expect(dialog()).toBeNull();
  });
  it("is asked about again, without a line, when another device made the task later, also when that is read after the answer", async () => {
    world.nodes.trip = { ...trip, ...day(18) };
    await editTask(day(20));
    await parentTo("여행");
    await answer(LATER);
    save.mockResolvedValueOnce({ outcome: "ask" } satisfies EditOutcome);
    await press("저장");
    expect(sent()).toMatchObject([{ agreement: agreed("trip", 20) }]);
    await change(() => (world.bits.milk = { ...milk, ...day(23), version: milk.version + 1 }));
    expect(within(question()!).getAllByRole("definition")[0]).toHaveTextContent("2026년 11월 23일");
    expect(screen.queryByText(/저장하지 못했/)).toBeNull();
    await answer(LATER);
    expect(sent()[1]).toMatchObject({ changes: { parentId: "trip" }, agreement: agreed("trip", 23) });
  });
});

describe("the outcomes", () => {
  it("keep what was typed after a refusal, with one line", async () => {
    refuse(new WriteRejectedError("no", { code: "cell_taken" }));
    await editTask();
    type("두유");
    await press("저장");
    expect(screen.getByText("저장하지 못했어요. 다시 시도해 주세요.")).toBeInTheDocument();
    expect(title()).toHaveValue("두유");
  });
  it("keep the chosen project while the item is shown there and put back", async () => {
    const give = held();
    await editTask();
    await parentTo("여행");
    await press("저장");
    await change(() => (world.bits.milk = { ...milk, parentId: "trip" }));
    await change(() => (full.ids = ["trip"]));
    expect(screen.queryByText(/빈 칸이 없어요/)).toBeNull();
    await give({ outcome: "refused", error: new WriteRejectedError("no", { code: "cell_taken" }) });
    await change(() => {
      world.bits.milk = milk;
      full.ids = [];
    });
    await press("저장");
    expect(sent()[1].changes).toEqual({ parentId: "trip" });
  });
  it("keep what was typed when the chosen project goes away while the save runs", async () => {
    const give = held();
    await editTask();
    type("두유");
    await parentTo("여행");
    await press("저장");
    await change(() => {
      world.bits.milk = { ...milk, title: "두유", parentId: "trip" };
      world.nodes.trip = { ...trip, deletedAt: 1 };
    });
    expect(dialog()).not.toBeNull();
    await give({ outcome: "refused", error: new WriteRejectedError("no", { code: "parent_inactive" }) });
    await change(() => (world.bits.milk = milk));
    expect(title()).toHaveValue("두유");
    expect(screen.getByText("이 프로젝트로 옮길 수 없어요. 다른 프로젝트를 골라 주세요.")).toBeInTheDocument();
    expect(screen.getByRole("combobox")).toBeInTheDocument();
    expect(late.reportLateEditRefusal).not.toHaveBeenCalled();
  });
  it("tell a move that was there after all also when the window is left", async () => {
    refuse(new WriteOutcomeUnknownError(null));
    await editTask();
    await parentTo("여행");
    await press("저장");
    await change(() => (world.bits.milk = { ...milk, parentId: "trip" }));
    await press("취소");
    expect(dialog()).toBeNull();
    expect(tellMoved).toHaveBeenCalledExactlyOnceWith("milk");
  });
  it("leave the second press of a double click on 저장 to nothing behind the window", async () => {
    const behind = vi.fn();
    document.body.addEventListener("click", behind);
    await editTask();
    await settle(() => void fireEvent.click(button("저장"), { detail: 1, clientX: 0, clientY: 0 }));
    expect(dialog()).toBeNull();
    behind.mockClear();
    fireEvent(document.body, new MouseEvent("pointerdown", { bubbles: true, cancelable: true, button: 0, clientX: 0, clientY: 0 }));
    fireEvent.click(document.body, { detail: 2 });
    expect(behind).not.toHaveBeenCalled();
    document.body.removeEventListener("click", behind);
  });
  it("tell a full project once, by its field", async () => {
    save.mockResolvedValueOnce({ outcome: "full" });
    await editTask();
    await parentTo("여행");
    await press("저장");
    await change(() => (full.ids = ["trip"]));
    expect(screen.getAllByText(/빈 칸이 없어요/)).toHaveLength(1);
  });
  it("say that a project cannot take the task any more", async () => {
    save.mockResolvedValueOnce({ outcome: "no-target" });
    await editTask();
    await parentTo("여행");
    await press("저장");
    expect(screen.getByText("이 프로젝트로 옮길 수 없어요. 다른 프로젝트를 골라 주세요.")).toBeInTheDocument();
  });
  it("send nothing offline, with the window kept", async () => {
    connection.isOffline = true;
    await editTask();
    type("두유");
    await press("저장");
    expect(save).not.toHaveBeenCalled();
    expect(reportOfflineWrite).toHaveBeenCalledOnce();
    expect(dialog()).not.toBeNull();
    connection.isOffline = false;
    refuse(new WriteOfflineError());
    await press("저장");
    expect(screen.queryByText(/저장하지 못했어요/)).toBeNull();
  });
  it("have nothing left to lose once an unsettled save turns out to be there, the move told then", async () => {
    refuse(new WriteOutcomeUnknownError(null));
    await editTask();
    type("두유");
    await parentTo("여행");
    await press("저장");
    expect(screen.getByText("'우유'가 저장됐는지 확인하지 못했어요.")).toBeInTheDocument();
    await escape();
    expect(question()).not.toBeNull();
    await answer("취소");
    await change(() => (world.bits.milk = { ...milk, title: "두유", parentId: "trip" }));
    expect(screen.queryByText(/확인하지 못했어요/)).toBeNull();
    await press("저장");
    expect(save).toHaveBeenCalledOnce();
    expect(tellMoved).toHaveBeenCalledExactlyOnceWith("milk");
    expect(dialog()).toBeNull();
  });
  it("send a value changed back after such a save", async () => {
    refuse(new WriteOutcomeUnknownError(null));
    await editTask();
    type("두유");
    await press("저장");
    await change(() => (world.bits.milk = { ...milk, title: "두유" }));
    type("우유");
    await press("저장");
    expect(sent()[1].changes).toEqual({ title: "우유" });
  });
  it("are told by a toast that names the saved title once the window is closed", async () => {
    const give = held();
    await editTask();
    type("두유");
    await press("저장");
    await press("취소");
    expect(question()).toBeNull();
    expect(dialog()).toBeNull();
    const error = new WriteRejectedError("no", { code: "cell_taken" });
    await give({ outcome: "refused", error });
    expect(late.reportLateEditRefusal).toHaveBeenCalledExactlyOnceWith(error, "우유");
  });
});

describe("the ways out", () => {
  const ways: [string, () => Promise<void>][] = [
    ["Esc", escape],
    ["×", () => press("닫기")],
    ["취소", () => press("취소")],
    ["a press outside", () => settle(() => void fireEvent.click(document.querySelector("[data-slot=item-veil]")!))],
    ["열기 on a toast", () => settle(() => void leaveOpenWindow())],
  ];
  it.each(ways)("ask before a change is lost: %s", async (_name, leave) => {
    await editProject();
    await settle(() => void fireEvent.click(screen.getByRole("radio", { name: "색 4" })));
    await leave();
    expect(question()).toHaveAccessibleName("바꾼 내용을 버릴까요?");
    expect(question()).toHaveTextContent("프로젝트는 바꾸기 전 그대로 남아요");
    await answer("취소");
    expect(dialog()).not.toBeNull();
    await leave();
    await answer("버리기");
    expect(dialog()).toBeNull();
    expect(save).not.toHaveBeenCalled();
  });
  it.each(ways)("ask nothing with no change, nor with one taken back: %s", async (_name, leave) => {
    await editTask();
    type("두유");
    type("우유");
    await leave();
    expect(question()).toBeNull();
    expect(dialog()).toBeNull();
  });
  it.each(ways)("ask nothing while a save runs: %s", async (_name, leave) => {
    const give = held();
    await editTask();
    type("두유");
    await press("저장");
    await leave();
    expect(question()).toBeNull();
    expect(dialog()).toBeNull();
    await give({ outcome: "saved" });
  });
  it("speak of the task, also when only its title was emptied", async () => {
    await editTask();
    type("");
    await escape();
    expect(question()).toHaveTextContent("할 일은 바꾸기 전 그대로 남아요");
  });
});

describe("a page changed under it", () => {
  const go = (path: string) => change(() => (page.path = path));
  it("keeps a window with a change, which still saves its item, and says no place", async () => {
    await editProject();
    type("사이트 2");
    await go("/");
    expect(dialog()).not.toBeNull();
    expect(screen.queryByText("상위 프로젝트")).toBeNull();
    await press("저장");
    expect(sent()[0]).toMatchObject({ id: "site", changes: { title: "사이트 2" } });
  });
  it("closes one without a change", async () => {
    await editTask();
    await go("/");
    expect(dialog()).toBeNull();
  });
  it("keeps one while its save runs", async () => {
    const give = held();
    await editTask();
    type("두유");
    await press("저장");
    await change(() => (world.bits.milk = { ...milk, title: "두유" }));
    await go("/");
    expect(dialog()).not.toBeNull();
    await give({ outcome: "saved" });
    expect(dialog()).toBeNull();
  });
});

describe("the focus after it", () => {
  const stage = (html: string) => {
    const grid = document.createElement("div");
    grid.innerHTML = html;
    document.body.append(grid);
    return () => grid.remove();
  };
  it("goes to the item's card, or once it was moved to the cell it left", async () => {
    const clear = stage(`<div data-grid-page="work"><div data-grid-cell="9,0" tabindex="-1" id="cell"><div data-grid-stop="milk" tabindex="-1" id="card"></div></div></div>`);
    await editTask();
    await press("저장");
    await waitFor(() => expect(document.getElementById("card")).toHaveFocus());
    await editTask();
    await parentTo("여행");
    document.getElementById("card")!.remove();
    await press("저장");
    await waitFor(() => expect(document.getElementById("cell")).toHaveFocus());
    clear();
  });
  it("goes to the Grid's stop when neither is there", async () => {
    const clear = stage(`<div data-grid-stop="other" tabindex="0" id="stop"></div>`);
    await editTask();
    await press("저장");
    await waitFor(() => expect(document.getElementById("stop")).toHaveFocus());
    clear();
  });

  describe("opened from a stop of the rail", () => {
    const RAIL = `<aside data-part="sidebar"><button data-rail-stop="home" tabindex="-1" id="home"></button><button data-rail-stop="favorite:site" tabindex="0" id="favorite"></button></aside>`;
    const CARD = `<div data-grid-page="work"><div data-grid-cell="0,0"><div data-grid-stop="site" tabindex="0" id="card"></div></div></div>`;
    const editFavorite = (more: Partial<Node> = {}) => {
      world.nodes.site = { ...site, ...more };
      return settle(() => useQuickCaptureStore.getState().openEditWindow({ kind: "node", ...site, ...more }, "favorite:site"));
    };
    const focused = (id: string) => waitFor(() => expect(document.getElementById(id)).toHaveFocus());

    it.each([["with", CARD], ["without", ""]])("goes back to it, saved or left, %s the card on the page", async (_name, card) => {
      const clear = stage(RAIL + card);
      await editFavorite();
      await press("저장");
      await focused("favorite");
      document.getElementById("favorite")!.blur();
      await editFavorite();
      await escape();
      await focused("favorite");
      clear();
    });
    it("goes back after a refusal that is then left", async () => {
      const clear = stage(RAIL + CARD);
      refuse(new WriteRejectedError("no", { code: "cell_taken" }));
      await editFavorite();
      type("새 사이트");
      await press("저장");
      expect(dialog()).not.toBeNull();
      await escape();
      await answer("버리기");
      await focused("favorite");
      clear();
    });
    it("goes to what stands in its place once it is gone", async () => {
      const clear = stage(RAIL + CARD);
      await editFavorite();
      document.getElementById("favorite")!.remove();
      document.getElementById("home")!.tabIndex = 0;
      await escape();
      await focused("home");
      clear();
    });
    it("goes to it on the rail of another page too, but after an open task window", async () => {
      const clear = stage(RAIL);
      await editFavorite();
      type("새 사이트");
      await change(() => (page.path = "/calendar/weekly"));
      await press("저장");
      await focused("favorite");
      document.getElementById("favorite")!.blur();
      const shut = stage(`<div data-app-role="task-window" tabindex="-1" id="task"></div>`);
      await editFavorite();
      await escape();
      await focused("task");
      shut();
      clear();
    });
  });
});
