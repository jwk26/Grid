import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CreateOutcome } from "@/hooks/use-create-item";
import { onRedraw, redraw, useRedraw } from "@/hooks/redraw-test-utils";
import { baseEntities } from "@/lib/db/boundary-cases";
import { DeadlineConflictError, WriteOfflineError, WriteOutcomeUnknownError } from "@/lib/db/write-errors";
import { useLocaleStore } from "@/stores/locale-store";
import { useQuickCaptureStore, type CreateDialogRequest } from "@/stores/quick-capture-store";
import type { Node } from "@/types";
import { CreateDialogs } from "./create-dialogs";

// The question about a deadline later than the parent's (SPEC Create and edit windows), with the real window in Korean.

const world = vi.hoisted(() => ({ nodes: {} as Record<string, unknown> }));
const createItem = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ usePathname: () => "/trash", useSearchParams: () => new URLSearchParams() }));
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
      const run = () => void read({ getAllActiveNodes: async () => Object.values(world.nodes), getAllActiveBits: async () => [] }).then(next);
      run();
      return { unsubscribe: onRedraw(run) };
    },
  }),
}));
// Its half second would reach into the next test; `launcher-open.test.tsx` has the real one.
const dropUnseenAnswers = vi.hoisted(() => vi.fn());
vi.mock("@/lib/launcher-open", async (original) => ({ ...(await original<object>()), dropUnseenAnswers }));
vi.mock("@/hooks/use-grid-full", () => ({ useIsGridFull: () => false }));
vi.mock("@/hooks/use-first-color", () => ({ useFirstColor: () => "hsl(16, 65%, 65%)" }));
vi.mock("@/hooks/use-create-item", () => ({ useCreateItem: () => createItem }));
vi.mock("@/hooks/use-edit-item", () => ({ useEditItem: () => ({}) }));

const NOW = new Date(2026, 10, 14, 10);
const day = (date: number, hour?: number) => ({ deadline: new Date(2026, 10, date, hour ?? 0).getTime(), deadlineAllDay: hour === undefined });
const node = (id: string, title: string, more: Partial<Node>): Node => ({ ...baseEntities.node, id, title, level: 0, deadline: null, deadlineAllDay: false, ...more });

const settle = (run: () => void = () => {}) =>
  act(async () => {
    run();
    for (let tick = 0; tick < 10; tick += 1) await Promise.resolve();
  });
const open = (more: Partial<CreateDialogRequest> = {}) =>
  settle(() => useQuickCaptureStore.getState().openCreateDialog({ kind: "bit", title: "우유", grid: { id: null, level: 0 }, parentId: "site", ...more } as CreateDialogRequest));
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const press = (name: string | RegExp) => settle(() => void fireEvent.click(button(name)));
/** A suggested day, from the list under the date. Today is a Saturday, whose next one is a week away. */
const pick = async (day: "오늘" | "다음 주말") => {
  await settle(() => void fireEvent.click(document.querySelector('[data-slot="deadline-pill"]')!));
  await settle(() => void fireEvent.click(screen.getByRole("menuitemradio", { name: new RegExp(`^${day}`) })));
};
const question = () => screen.queryByRole("alertdialog");
const dates = () => within(question()!).getAllByRole("definition").map(({ textContent }) => textContent);
const answer = (name: "취소" | "함께 조정") => settle(() => void fireEvent.click(within(question()!).getByRole("button", { name })));
const make = () => settle(() => void fireEvent.click(document.querySelectorAll('[data-slot="item-foot"] [data-part="button"]')[1]));
const parentTo = async (name: string) => {
  await press("변경");
  await settle(() => void fireEvent.click(screen.getAllByRole("option", { name: new RegExp(`^${name}`) })[0]));
};
const type = (field: string, value: string) => fireEvent.change(screen.getByLabelText(field), { target: { value } });
const sent = () => createItem.mock.calls.map(([request]) => request);
const DATE = /^(11월 \d+일|날짜)$/;

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  world.nodes = {
    site: node("site", "사이트", day(15)),
    trip: node("trip", "여행", { ...day(16), x: 3 }),
    free: node("free", "자유", { x: 5 }),
  };
  useLocaleStore.setState({ language: "ko" });
  createItem.mockResolvedValue({ outcome: "created", id: "x", cell: { x: 0, y: 0 } } satisfies CreateOutcome);
  render(<CreateDialogs />);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.clearAllMocks();
  useQuickCaptureStore.setState({ activeOverlay: null, createDialog: null });
});

describe("a choice that makes it later", () => {
  it("asks with both dates; 취소 brings the old date back, and nothing is written", async () => {
    await open();
    await pick("오늘");
    expect(question()).toBeNull();
    await pick("다음 주말");
    expect(question()).toHaveAccessibleName("마감일 충돌");
    expect(question()).toHaveTextContent("상위 프로젝트 '사이트'보다 늦어요.");
    expect(question()).toHaveTextContent("상위 프로젝트 '사이트'의 마감일도 함께 조정할까요?");
    expect(dates()).toEqual(["2026년 11월 21일", "2026년 11월 15일 → 2026년 11월 21일"]);
    await answer("취소");
    await waitFor(() => expect(question()).toBeNull());
    expect(button("11월 14일")).toBeInTheDocument();
    expect(createItem).not.toHaveBeenCalled();
    await make();
    expect(sent()).toMatchObject([{ ...day(14), extendParent: false }]);
  });

  it("keeps the date when it is agreed to, and only 만들기 sends both, once", async () => {
    await open();
    await pick("다음 주말");
    await answer("함께 조정");
    expect(createItem).not.toHaveBeenCalled();
    await make();
    expect(sent()).toMatchObject([{ kind: "bit", parentId: "site", ...day(21), extendParent: true }]);
  });

  it("asks when a parent is chosen, and 취소 brings the parent before it back", async () => {
    await open({ parentId: "free" });
    await pick("다음 주말");
    await parentTo("사이트");
    expect(dates()).toEqual(["2026년 11월 21일", "2026년 11월 15일 → 2026년 11월 21일"]);
    await answer("취소");
    expect(screen.getByText("자유")).toBeInTheDocument();
    expect(button("변경")).toHaveFocus();
  });

  it("opens the list again when the first parent is taken back", async () => {
    await open({ parentId: null });
    await pick("다음 주말");
    await settle(() => void fireEvent.click(screen.getAllByRole("option", { name: /^사이트/ })[0]));
    await answer("취소");
    expect(screen.getByRole("combobox", { name: "프로젝트 검색" })).toHaveFocus();
  });

  it("names a project without a title as a new one", async () => {
    await open({ kind: "node", title: "", grid: { id: "site", level: 1 } });
    await pick("다음 주말");
    expect(question()).toHaveTextContent("새 프로젝트의 마감일이");
  });

  it("asks nothing for a project on Home, however late", async () => {
    await open({ kind: "node", parentId: undefined } as never);
    await pick("다음 주말");
    expect(question()).toBeNull();
    await make();
    expect(sent()).toMatchObject([{ kind: "node", parentId: null, ...day(21), extendParent: false }]);
  });

  it("asks when a time is cleared, and says the times on the same day", async () => {
    world.nodes.site = node("site", "사이트", day(14, 17));
    await open({ due: { ...day(14, 9) } as { deadline: number; deadlineAllDay: boolean } });
    await press("시간 지우기");
    expect(dates()).toEqual(["2026년 11월 14일 종일", "2026년 11월 14일 오후 5:00 → 종일"]);
    await answer("취소");
    expect(button("오전 9:00")).toBeInTheDocument();
  });
});

describe("an agreement", () => {
  it("comes back with 취소 of a later parent, and is not asked for again", async () => {
    await open();
    await pick("다음 주말");
    await answer("함께 조정");
    await parentTo("여행");
    await answer("취소");
    await make();
    expect(sent()).toMatchObject([{ parentId: "site", extendParent: true }]);
  });

  it("lapses with a parent that fits, so the first asks again", async () => {
    await open();
    await pick("다음 주말");
    await answer("함께 조정");
    await parentTo("자유");
    expect(question()).toBeNull();
    await parentTo("사이트");
    expect(question()).toBeInTheDocument();
  });
});

describe("a time", () => {
  const openTime = async () => {
    world.nodes.site = node("site", "사이트", day(14, 9));
    await open({ due: day(14, 8) });
    await press("오전 8:00");
  };

  it("typed digit by digit asks once, when its small window closes; 취소 brings back what stood when it opened", async () => {
    await openTime();
    type("시", "1");
    type("시", "18");
    expect(question()).toBeNull();
    await settle(() => void fireEvent.keyDown(screen.getByLabelText("시"), { key: "Enter" }));
    expect(dates()).toEqual(["2026년 11월 14일 오후 6:00", "2026년 11월 14일 오전 9:00 → 오후 6:00"]);
    await answer("취소");
    expect(question()).toBeNull();
    expect(button("오전 8:00")).toBeInTheDocument();
  });

  it("keeps an agreement while a smaller one is typed on the way to one that is covered", async () => {
    await openTime();
    type("시", "18");
    await settle(() => void fireEvent.keyDown(screen.getByLabelText("시"), { key: "Enter" }));
    await answer("함께 조정");
    await press("오후 6:00");
    type("시", "1");
    type("시", "17");
    await settle(() => void fireEvent.keyDown(screen.getByLabelText("시"), { key: "Enter" }));
    expect(question()).toBeNull();
    await make();
    expect(sent()).toMatchObject([{ ...day(14, 17), extendParent: true }]);
  });

  it("sent from its small window asks as 만들기 does, once, and goes on when agreed", async () => {
    await openTime();
    type("시", "18");
    await settle(() => void fireEvent.keyDown(screen.getByLabelText("시"), { key: "Enter", metaKey: true }));
    expect(question()).toBeInTheDocument();
    await answer("함께 조정");
    await settle();
    expect(question()).toBeNull();
    expect(sent()).toMatchObject([{ ...day(14, 18), extendParent: true }]);
    expect(createItem).toHaveBeenCalledOnce();
  });

  it("pressed 만들기 over it, asks as 만들기 does", async () => {
    await openTime();
    type("시", "18");
    const target = document.querySelectorAll('[data-slot="item-foot"] [data-part="button"]')[1];
    await settle(() => void fireEvent.pointerDown(target));
    expect(question()).toBeNull();
    await settle(() => {
      fireEvent.pointerUp(target);
      fireEvent.click(target);
    });
    await act(() => new Promise((done) => setTimeout(done, 80)));
    await answer("함께 조정");
    expect(createItem).toHaveBeenCalledOnce();
  });
});

describe("what was not covered, at 만들기", () => {
  it("asks for a kind that was switched, goes on when agreed, and 취소 only returns", async () => {
    await open({ kind: "node", grid: { id: "site", level: 1 }, parentId: undefined } as never);
    await pick("오늘");
    world.nodes.site = node("site", "사이트", day(12));
    await settle(redraw);
    expect(question()).toBeNull();
    await make();
    expect(dates()).toEqual(["2026년 11월 14일", "2026년 11월 12일 → 2026년 11월 14일"]);
    await answer("취소");
    expect(button(DATE)).toHaveTextContent("11월 14일");
    expect(createItem).not.toHaveBeenCalled();
    await make();
    await answer("함께 조정");
    expect(sent()).toMatchObject([{ kind: "node", parentId: "site", extendParent: true }]);
  });

  it("asks with the new date when the server refuses, also when that date comes after the refusal", async () => {
    createItem.mockResolvedValueOnce({ outcome: "refused", place: "사이트", error: new DeadlineConflictError("child_exceeds_parent", ["site"]) });
    await open();
    await pick("오늘");
    await make();
    expect(question()).toBeNull();
    expect(screen.getByRole("alert")).toHaveTextContent("만들지 못했어요. 다시 시도해 주세요.");
    world.nodes.site = node("site", "사이트", day(12));
    await settle(redraw);
    expect(dates()).toEqual(["2026년 11월 14일", "2026년 11월 12일 → 2026년 11월 14일"]);
    await answer("함께 조정");
    expect(sent().map(({ extendParent }) => extendParent)).toEqual([false, true]);
  });

  it("does not ask when the parent moved later meanwhile, and leaves it alone", async () => {
    await open();
    await pick("다음 주말");
    await answer("함께 조정");
    world.nodes.site = node("site", "사이트", day(28));
    await settle(redraw);
    await make();
    expect(sent()).toMatchObject([{ extendParent: false }]);
  });

  it.each([
    ["offline", new WriteOfflineError()],
    ["not settled", new WriteOutcomeUnknownError(null)],
  ])("keeps the agreement for a second try when the create was %s", async (_label, error) => {
    createItem.mockResolvedValueOnce({ outcome: "refused", place: "사이트", error });
    await open();
    await pick("다음 주말");
    await answer("함께 조정");
    await make();
    expect(question()).toBeNull();
    await make();
    expect(sent().map(({ extendParent }) => extendParent)).toEqual([true, true]);
  });
});

it("has the focus on 취소, and is not answered by a key pressed as it comes", async () => {
  await open();
  expect(dropUnseenAnswers).not.toHaveBeenCalled();
  await pick("다음 주말");
  expect(within(question()!).getByRole("button", { name: "취소" })).toHaveFocus();
  expect(dropUnseenAnswers).toHaveBeenCalledOnce();
});

describe("while the question is open", () => {
  it("nothing behind it changes or creates, so 취소 brings back what stood before", async () => {
    await open();
    await pick("오늘");
    const clear = button("마감 지우기");
    await pick("다음 주말");
    await settle(() => void fireEvent.click(clear));
    fireEvent.change(screen.getByLabelText("제목", { selector: "textarea" }), { target: { value: "다른 제목" } });
    await settle(() => void fireEvent.keyDown(document.querySelector("textarea")!, { key: "Enter", metaKey: true }));
    expect(createItem).not.toHaveBeenCalled();
    await answer("취소");
    expect(button("11월 14일")).toBeInTheDocument();
    expect(document.querySelector("textarea")).toHaveValue("우유");
  });

  it("takes a time that was typed back with the suggested one pressed after it", async () => {
    world.nodes.site = node("site", "사이트", day(14, 9));
    await open({ due: day(14, 8) });
    await press("오전 8:00");
    type("시", "18");
    const nine = screen.getByRole("menuitemradio", { name: "오후 9:00" });
    await settle(() => void fireEvent.pointerDown(nine));
    await settle(() => {
      fireEvent.pointerUp(nine);
      fireEvent.click(nine);
    });
    await act(() => new Promise((done) => setTimeout(done, 80)));
    expect(dates()).toEqual(["2026년 11월 14일 오후 9:00", "2026년 11월 14일 오전 9:00 → 오후 9:00"]);
    await answer("취소");
    await waitFor(() => expect(question()).toBeNull());
    expect(button("오전 8:00")).toBeInTheDocument();
  });

  it("asks nothing about a typed time whose date its × clears", async () => {
    world.nodes.site = node("site", "사이트", day(14, 9));
    await open({ due: day(14, 8) });
    await press("오전 8:00");
    type("시", "18");
    const clear = button("마감 지우기");
    await settle(() => void fireEvent.pointerDown(clear));
    await settle(() => {
      fireEvent.pointerUp(clear);
      fireEvent.click(clear);
    });
    await act(() => new Promise((done) => setTimeout(done, 80)));
    expect(question()).toBeNull();
    expect(button("날짜")).toBeInTheDocument();
  });

  it("keeps a time that was typed when the parent pressed over it is taken back", async () => {
    await open({ parentId: null, due: day(18) });
    await press("시간");
    type("시", "11");
    const row = screen.getAllByRole("option", { name: /^사이트/ })[0];
    await settle(() => void fireEvent.pointerDown(row));
    await settle(() => {
      fireEvent.pointerUp(row);
      fireEvent.click(row);
    });
    await act(() => new Promise((done) => setTimeout(done, 80)));
    await answer("취소");
    expect(screen.getByRole("combobox", { name: "프로젝트 검색" })).toBeInTheDocument();
    expect(button("오전 11:00")).toBeInTheDocument();
  });

  it("one of 만들기 goes for good when the parent's date moves later", async () => {
    await open();
    await pick("오늘");
    world.nodes.site = node("site", "사이트", day(12));
    await settle(redraw);
    await make();
    expect(question()).toBeInTheDocument();
    for (const date of [20, 12]) {
      world.nodes.site = node("site", "사이트", day(date));
      await settle(redraw);
      expect(question()).toBeNull();
    }
  });

  it("waits behind the question before text is lost, which comes first, and is asked once the user stays", async () => {
    world.nodes.site = node("site", "사이트", day(14, 9));
    await open({ due: day(14, 8) });
    await press("오전 8:00");
    type("시", "18");
    const close = button("닫기");
    await settle(() => void fireEvent.pointerDown(close));
    await settle(() => {
      fireEvent.pointerUp(close);
      fireEvent.click(close);
    });
    await act(() => new Promise((done) => setTimeout(done, 80)));
    expect(screen.getAllByRole("alertdialog", { hidden: true })).toHaveLength(1);
    expect(question()).toHaveAccessibleName("이 할 일을 버릴까요?");
    await answer("취소");
    await settle();
    expect(question()).toHaveAccessibleName("마감일 충돌");
  });
});
