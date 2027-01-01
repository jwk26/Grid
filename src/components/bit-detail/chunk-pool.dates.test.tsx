import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { addDays, startOfDay } from "date-fns";
import { useEffect, useState } from "react";
import { afterEach, beforeEach, describe, expect, it, onTestFinished, vi } from "vitest";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { baseEntities } from "@/lib/db/boundary-cases";
import { toastCopy } from "@/lib/copy/feedback";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import type { Bit, Chunk, Node } from "@/types";
import { ChunkPool } from "./chunk-pool";

// The dates of the steps with the real small windows over a small account (SPEC Bit Detail Popup, "A step's date and time").

type Options = { extendParent?: boolean; report?: boolean };
type Account = { task: Bit; project: Node; steps: Chunk[] };
const store = vi.hoisted(() => ({ account: null as unknown, draw: () => {} }));
const account = () => store.account as Account;
const change = (next: Partial<Account>) => {
  store.account = { ...account(), ...next };
  store.draw();
};
const patch = (id: string, data: Partial<Chunk>) => change({ steps: account().steps.map((step) => (step.id === id ? { ...step, ...data } : step)) });
const actions = vi.hoisted(() => ({
  readChunks: vi.fn(),
  readParents: vi.fn(),
  createChunk: vi.fn(),
  deleteChunk: vi.fn(),
  updateChunk: vi.fn(),
  reorderChunks: vi.fn(),
}));
const toasts = vi.hoisted(() => ({ showToast: vi.fn(), showNamedToast: vi.fn(), showActionToast: vi.fn() }));
vi.mock("@/hooks/use-chunk-actions", () => ({ useChunkActions: () => actions }));
vi.mock("@/lib/feedback/toast", () => toasts);
vi.mock("@/lib/launcher-open", async (original) => ({ ...(await original<object>()), dropUnseenAnswers: () => {} }));
vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });

// A Monday, whatever day the suite runs: on a Saturday the list has no 일주일 뒤 (SPEC, The date button).
const NOW = new Date(2027, 0, 4, 10);
const at = (day: number, hours = 0) => addDays(startOfDay(NOW), day).setHours(hours, 0, 0, 0);
const step = (id: string, day: number | null, over: Partial<Chunk> = {}): Chunk => ({
  ...baseEntities.chunk,
  id,
  title: id.toUpperCase(),
  status: "incomplete",
  time: day === null ? null : at(day),
  timeAllDay: day !== null,
  ...over,
});
/** The press in progress, as `usePressOver` has it. */
const pressing = { over: Promise.resolve() };
const waitForPress = () => pressing.over;
let bits = 0;
/** The task is due in 6 days, its project in 20. */
function has(steps: Chunk[], task: Partial<Bit> = {}, project: Partial<Node> = {}) {
  store.account = {
    task: { ...baseEntities.bit, id: `t${(bits += 1)}`, title: "할 일", deadline: at(6), deadlineAllDay: true, deletedAt: null, archivedAt: null, ...task },
    project: { ...baseEntities.node, id: "p", title: "이사", deadline: at(20), deadlineAllDay: true, ...project },
    steps: steps.map((one, order) => ({ ...one, order })),
  };
}
const conflict = (table: string) => new WriteRejectedError("late", { code: "deadline_exceeds_parent", table } as never);

function Window() {
  const [, setCount] = useState(0);
  useEffect(() => {
    Object.assign(store, { draw: () => setCount((count) => count + 1) });
  }, []);
  const { task, project, steps } = account();
  return (
    <RedrawnScreen>
      <ChunkPool chunks={steps} pressOver={waitForPress} project={project} task={task} />
    </RedrawnScreen>
  );
}

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  vi.clearAllMocks();
  actions.readChunks.mockImplementation(async () => account().steps);
  actions.readParents.mockImplementation(async () => ({ task: account().task, project: account().project }));
  actions.updateChunk.mockReset().mockImplementation(async (id: string, data: Partial<Chunk>, options?: Options) => {
    patch(id, data);
    if (options?.extendParent) change({ task: { ...account().task, deadline: data.time ?? null, deadlineAllDay: data.timeAllDay ?? false } });
  });
  actions.reorderChunks.mockReset().mockImplementation(async (_bit: string, ids: string[]) => change({ steps: account().steps.map((one) => ({ ...one, order: ids.indexOf(one.id) })) }));
  actions.deleteChunk.mockReset().mockResolvedValue(undefined);
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const button = (name: string | RegExp) => screen.getByRole("button", { name, hidden: true });
const press = (name: string | RegExp) => act(async () => void fireEvent.click(button(name)));
const choose = (name: RegExp) => act(async () => void fireEvent.click(screen.getByRole("menuitemradio", { name })));
const dateOf = (id: string) => document.querySelector<HTMLElement>(`[data-step-row="${id}"] [data-due="date"]`)!;
const timeOf = (id: string) => document.querySelector<HTMLElement>(`[data-step-row="${id}"] [data-due="time"]`)!;
const openDate = (id: string) => act(async () => void fireEvent.click(dateOf(id)));
const openTime = (id: string) => act(async () => void fireEvent.click(timeOf(id)));
const typeHour = (value: string) => act(async () => void fireEvent.change(screen.getByRole("textbox", { name: "시" }), { target: { value } }));
const endTime = () => act(async () => void fireEvent.keyDown(screen.getByRole("textbox", { name: "시" }), { key: "Enter" }));
const settle = () => act(async () => void (await new Promise((resolve) => setTimeout(resolve, 20))));
const order = () => [...document.querySelectorAll<HTMLElement>("[data-step-row]")].map((row) => row.dataset.stepRow).join("");
const saved = () => actions.updateChunk.mock.calls.map(([id, data, options]) => [id, data.time, data.timeAllDay, (options as Options)?.extendParent ?? false]);
const [tomorrow, week] = [/^내일/, /^일주일 뒤/];

describe("a step's date", () => {
  it("is given at the end of a row without one, all day, and the focus goes to its 시간", async () => {
    has([step("a", null)]);
    render(<Window />);
    expect(dateOf("a")).toHaveAccessibleName("'A' 날짜 정하기");
    await openDate("a");
    await choose(tomorrow);
    await settle();
    expect(saved()).toEqual([["a", at(1), true, false]]);
    expect(dateOf("a")).toHaveAttribute("data-slot", "deadline-pill");
    expect(timeOf("a")).toHaveTextContent("시간");
    expect(timeOf("a")).toHaveFocus();
  });

  it("gets a time in one write, no digit of it, and keeps it on another day", async () => {
    has([step("a", 2)]);
    render(<Window />);
    await openTime("a");
    await typeHour("1");
    await typeHour("10");
    expect(saved()).toEqual([]);
    await endTime();
    await settle();
    expect(saved()).toEqual([["a", at(2, 10), false, false]]);
    await openDate("a");
    await choose(tomorrow);
    expect(saved().at(-1)).toEqual(["a", at(1, 10), false, false]);
  });

  it("is cleared with its time by its own ×, the time alone by the other", async () => {
    has([step("a", 2, { time: at(2, 10), timeAllDay: false })]);
    render(<Window />);
    await press("'A' 시간 지우기");
    await press("'A' 날짜 지우기");
    expect(saved()).toEqual([["a", at(2), true, false], ["a", null, false, false]]);
    await settle();
    expect(dateOf("a")).toHaveFocus();
  });

  it("has no button on a finished step; one with a date keeps it, and cleared the focus goes to the title", async () => {
    has([step("a", null, { status: "complete" }), step("b", 2, { status: "complete" })]);
    render(<Window />);
    expect(dateOf("a")).toBeNull();
    await press("'B' 날짜 지우기");
    await settle();
    expect(document.activeElement).toHaveTextContent("B");
    expect(document.activeElement).toHaveAttribute("data-slot", "title-rest");
  });

  it("asks nothing under a task without a deadline", async () => {
    has([step("a", null)], { deadline: null }, { deadline: at(1) });
    render(<Window />);
    await openDate("a");
    await choose(week);
    expect(saved()).toEqual([["a", at(7), true, false]]);
  });
});

describe("a step's date later than its task's deadline", () => {
  const ask = async () => {
    render(<Window />);
    await openDate("a");
    await choose(week);
  };
  const line = () => document.querySelector('[data-step-row="a"] [data-part="reason"]')?.textContent ?? null;

  it("is asked about first, by its own words, and saves both in one call", async () => {
    has([step("a", null)]);
    await ask();
    expect(screen.getByRole("alertdialog")).toHaveTextContent("단계 'A'의 날짜가 할 일 '할 일'의 마감일보다 늦어요.");
    expect(screen.getByRole("alertdialog")).toHaveTextContent("할 일 '할 일'의 마감일도 함께 조정할까요?");
    expect(saved()).toEqual([]);
    await press("함께 조정");
    await settle();
    expect(saved()).toEqual([["a", at(7), true, true]]);
    expect(timeOf("a")).toHaveFocus();
  });

  it("is taken back by 취소, with the focus where it was chosen", async () => {
    has([step("a", null)]);
    await ask();
    await press("취소");
    await settle();
    expect(saved()).toEqual([]);
    expect(dateOf("a")).toHaveAccessibleName("'A' 날짜 정하기");
    expect(dateOf("a")).toHaveFocus();
  });

  it("asks about a time once its small window has closed", async () => {
    has([step("a", 6)], { deadline: at(6, 12), deadlineAllDay: false });
    render(<Window />);
    await openTime("a");
    await typeHour("17");
    expect(screen.queryByRole("alertdialog")).toBeNull();
    await endTime();
    expect(screen.getByRole("alertdialog")).toHaveTextContent("오후 12:00 → 오후 5:00");
    await press("취소");
    await settle();
    expect(timeOf("a")).toHaveTextContent("시간");
    expect(timeOf("a")).toHaveFocus();
  });

  it("asks and sends nothing past the project's too, and a line says why until the next choice", async () => {
    has([step("a", null)], {}, { deadline: at(6) });
    await ask();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(saved()).toEqual([]);
    await settle();
    expect(dateOf("a")).toHaveFocus();
    expect(line()).toBe("상위 프로젝트의 마감일보다 늦게 지정할 수 없어요");
    await openDate("a");
    await choose(tomorrow);
    expect(line()).toBeNull();
    expect(saved()).toEqual([["a", at(1), true, false]]);
  });

  it("hides that line while the date would be accepted, by either deadline, and brings it back", async () => {
    has([step("a", null)], {}, { deadline: at(6) });
    await ask();
    const { task, project } = account();
    act(() => change({ project: { ...project, deadline: at(9) } }));
    expect(line()).toBeNull();
    act(() => change({ project }));
    expect(line()).not.toBeNull();
    act(() => change({ task: { ...task, deadline: null } }));
    expect(line()).toBeNull();
    expect(saved()).toEqual([]);
  });

  it.each([
    ["both moved as it said", { task: 0, project: 0 }, true],
    ["the task's alone moved elsewhere", { task: 5, project: 20 }, false],
    ["the project's alone moved elsewhere", { task: 6, project: 19 }, false],
  ])("judges a line that the server brought by the window's deadlines once their news has come: %s", async (_what, days, holds) => {
    has([step("a", null)]);
    const { task, project } = account();
    const dueIn = (own: number, above: number) => ({ task: { ...task, deadline: at(own) }, project: { ...project, deadline: at(above) } });
    actions.readParents.mockResolvedValueOnce(dueIn(0, 0));
    actions.updateChunk.mockRejectedValueOnce(conflict("bits"));
    render(<Window />);
    await openDate("a");
    await choose(tomorrow);
    await settle();
    expect(line()).not.toBeNull();
    act(() => change(dueIn(days.task, days.project)));
    expect(line() !== null).toBe(holds);
    // From then on the window's own count.
    act(() => change({ task, project }));
    expect(line()).toBeNull();
  });

  it("names the hour in that line on the same day", async () => {
    has([step("a", 7)], { deadline: at(7, 9), deadlineAllDay: false }, { deadline: at(7, 9), deadlineAllDay: false });
    render(<Window />);
    await openTime("a");
    await typeHour("17");
    await endTime();
    expect(line()).toMatch(/^상위 프로젝트의 마감일\(\d+월 \d+일 오전 9:00\)보다 늦게 지정할 수 없어요$/);
  });

  it.each([
    ["question", 10, () => screen.queryByRole("alertdialog")],
    ["line", 0, line],
  ])("brings the %s when another tab moved a deadline, with no toast and no second call", async (_what, projectDay, shown) => {
    has([step("a", null)]);
    // The news of it reaches the window after the refusal.
    actions.readParents.mockResolvedValueOnce({ task: { ...account().task, deadline: at(0) }, project: { ...account().project, deadline: at(projectDay) } });
    actions.updateChunk.mockRejectedValueOnce(conflict("bits"));
    render(<Window />);
    await openDate("a");
    await choose(tomorrow);
    await settle();
    expect(shown()).not.toBeNull();
    expect(actions.updateChunk).toHaveBeenCalledOnce();
    expect(toasts.showToast).not.toHaveBeenCalled();
  });

  it("shows the line when the server refuses the answer for the project's deadline", async () => {
    has([step("a", null)]);
    await ask();
    actions.updateChunk.mockImplementationOnce(async () => {
      change({ project: { ...account().project, deadline: at(3) } });
      throw conflict("nodes");
    });
    await press("함께 조정");
    await settle();
    expect(line()).toContain("상위 프로젝트의 마감일");
    expect(toasts.showToast).not.toHaveBeenCalled();
  });
});

describe("a step's date that is not saved", () => {
  const choice = async (error: Error) => {
    has([step("a", null), step("b", 3), step("c", null)]);
    actions.updateChunk.mockRejectedValueOnce(error);
    render(<Window />);
    await openDate("c");
    await choose(tomorrow);
    await settle();
    expect(actions.reorderChunks).not.toHaveBeenCalled();
    expect(actions.updateChunk).toHaveBeenCalledOnce();
  };
  it("goes back, with one toast for a refusal", async () => {
    await choice(new WriteRejectedError("gone", { code: "not_found" } as never));
    expect(toasts.showToast).toHaveBeenCalledExactlyOnceWith(toastCopy.rolledBackDeadline, "C");
    expect(dateOf("c")).toHaveAttribute("data-slot", "step-action");
  });
  it.each([new WriteOfflineError(), new WriteOutcomeUnknownError(null), new WriteOutcomeUnknownError(true)])("brings no toast of its own for %s, and no order", async (error) => {
    await choice(error);
    expect(toasts.showToast).not.toHaveBeenCalled();
  });
});

/** The next date shows at once and is saved when the returned function is called. */
function slowly() {
  let answer!: () => void;
  actions.updateChunk.mockImplementationOnce(async (id: string, data: Partial<Chunk>) => {
    patch(id, data);
    await new Promise<void>((resolve) => (answer = resolve));
  });
  return () => answer();
}

describe("a step's place", () => {
  it("is taken once the date is saved, with the focus still on its 시간", async () => {
    has([step("a", 2), step("b", 5), step("c", null)]);
    const answer = slowly();
    render(<Window />);
    await openDate("c");
    await choose(tomorrow);
    await settle();
    expect(order()).toBe("abc");
    await act(async () => answer());
    await settle();
    expect(order()).toBe("cab");
    expect(actions.reorderChunks).toHaveBeenCalledOnce();
    expect(timeOf("c")).toHaveFocus();
  });

  it("is not taken when a date or a time is cleared", async () => {
    has([step("b", 5), step("a", 2, { time: at(2, 10), timeAllDay: false })]);
    render(<Window />);
    await press("'A' 시간 지우기");
    await press("'B' 날짜 지우기");
    await settle();
    expect(actions.reorderChunks).not.toHaveBeenCalled();
  });

  it("waits while the step's time is being typed, and then goes by that time, once", async () => {
    has([step("a", 1, { time: at(1, 9), timeAllDay: false }), step("b", 5), step("c", null)]);
    const answer = slowly();
    render(<Window />);
    await openDate("c");
    await choose(tomorrow);
    await openTime("c");
    await act(async () => answer());
    await typeHour("8");
    await settle();
    expect(order()).toBe("abc");
    await endTime();
    await settle();
    expect(order()).toBe("cab");
    expect(actions.reorderChunks).toHaveBeenCalledOnce();
  });

  it("waits while a title is being typed", async () => {
    has([step("a", 2), step("b", 5), step("c", null)]);
    const answer = slowly();
    render(<Window />);
    await openDate("c");
    await choose(tomorrow);
    await settle();
    await act(async () => void fireEvent.click(screen.getByText("A")));
    await act(async () => answer());
    await settle();
    expect(order()).toBe("abc");
    await act(async () => void fireEvent.keyDown(screen.getByRole("textbox", { name: "제목" }), { key: "Escape" }));
    await settle();
    expect(order()).toBe("cab");
  });

  it("is still taken after the window has closed over an open small window", async () => {
    has([step("a", 2), step("b", 5), step("c", null)]);
    const answer = slowly();
    const { unmount } = render(<Window />);
    await openDate("c");
    await choose(tomorrow);
    await openTime("c");
    await act(async () => answer());
    await settle();
    expect(actions.reorderChunks).not.toHaveBeenCalled();
    unmount();
    await settle();
    expect(actions.reorderChunks).toHaveBeenCalledExactlyOnceWith(account().task.id, ["c", "a", "b"], { report: false });
  });
});

describe("a time in its open small window as the window closes", () => {
  const close = async (gone: () => void) => {
    has([step("a", 2)]);
    const { unmount } = render(<Window />);
    await openTime("a");
    await typeHour("10");
    gone();
    unmount();
    await settle();
  };
  it("is saved once", async () => {
    await close(() => {});
    expect(actions.updateChunk.mock.calls).toEqual([["a", { time: at(2, 10), timeAllDay: false }, { report: false, language: "ko" }]]);
  });
  it.each([
    ["the task", () => actions.readParents.mockResolvedValueOnce(null)],
    ["the step", () => actions.readChunks.mockResolvedValueOnce([])],
  ])("goes with %s when that is gone", async (_what, gone) => {
    await close(gone);
    expect(actions.updateChunk).not.toHaveBeenCalled();
  });
});

it("sends no time for a step whose delete ended the typing", async () => {
  has([step("a", 2)]);
  actions.deleteChunk.mockImplementation(() => new Promise(() => {}));
  render(<Window />);
  await openTime("a");
  await typeHour("10");
  await press("'A' 삭제");
  await endTime();
  await settle();
  expect(actions.updateChunk).not.toHaveBeenCalled();
});

/** Moves the first step one place down by key; jsdom has no layout, so each row is given its box. */
async function lift(id: string) {
  vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
    const index = [...document.querySelectorAll("[data-step-row]")].indexOf(this.closest("[data-step-row]") as Element);
    return index === -1 ? new DOMRect(0, 0, 300, 40) : new DOMRect(0, index * 40, 300, 40);
  });
  const key = (target: Element | Document, code: string) =>
    act(async () => {
      fireEvent.keyDown(target, { key: code === "Space" ? " " : code, code });
      await new Promise((resolve) => setTimeout(resolve, 30));
    });
  const handle = document.querySelector<HTMLElement>(`[data-step-row="${id}"] [data-use="reorder"]`)!;
  act(() => handle.focus());
  await key(handle, "Space");
  return { move: () => key(document, "ArrowDown"), end: (code: "Space" | "Escape") => key(document, code) };
}

describe("what meets a date on its way", () => {
  const dated = async () => {
    has([step("a", 2), step("b", 5), step("c", null)]);
    const answer = slowly();
    const view = render(<Window />);
    await openDate("c");
    await choose(tomorrow);
    await settle();
    return {
      ...view,
      answer: async () => {
        await act(async () => answer());
        await settle();
      },
    };
  };
  afterEach(() => vi.restoreAllMocks());

  it("is a drag: the place waits for its end, and a drop elsewhere wins", async () => {
    const { answer } = await dated();
    const drag = await lift("a");
    await drag.move();
    await answer();
    expect(actions.reorderChunks).not.toHaveBeenCalled();
    await drag.end("Space");
    await settle();
    expect(actions.reorderChunks.mock.calls.map(([, ids]) => ids.join(""))).toEqual(["bac"]);
  });

  it("is a drag that ends where it began: the place is taken then", async () => {
    const { answer } = await dated();
    const drag = await lift("a");
    await answer();
    expect(actions.reorderChunks).not.toHaveBeenCalled();
    await drag.end("Escape");
    await settle();
    expect(order()).toBe("cab");
  });

  it("is a question: no row moves behind it", async () => {
    has([step("a", 2), step("b", 5), step("c", null), step("d", null)]);
    const answer = slowly();
    render(<Window />);
    await openDate("c");
    await choose(tomorrow);
    await settle();
    await openDate("d");
    await choose(week);
    await settle();
    await act(async () => answer());
    await settle();
    expect(order()).toBe("abcd");
    await press("취소");
    await settle();
    expect(order()).toBe("cabd");
  });

  it.each([
    ["follows the row", false, 1],
    ["stays after a scroll", true, 0],
  ])("is the list's own scroll: it %s", async (_what, isScrolled, count) => {
    const { answer } = await dated();
    const seen = vi.fn();
    Element.prototype.scrollIntoView = seen;
    if (isScrolled) document.querySelector('[data-slot="step-scroll"] [data-slot="scroll-viewport"]')!.scrollTop = 90;
    await answer();
    expect(order()).toBe("cab");
    expect(seen).toHaveBeenCalledTimes(count);
    expect(document.querySelector('[data-step-row="c"]')).toHaveAttribute("data-placed");
    // @ts-expect-error jsdom has none
    delete Element.prototype.scrollIntoView;
  });

  it("is an unknown outcome of a later time: no order, though the date was saved", async () => {
    has([step("a", 2), step("b", 5), step("c", null)]);
    const answer = slowly();
    const { unmount } = render(<Window />);
    await openDate("c");
    await choose(tomorrow);
    await settle();
    await openTime("c");
    await act(async () => answer());
    await typeHour("8");
    actions.updateChunk.mockRejectedValueOnce(new WriteOutcomeUnknownError(null));
    unmount();
    await settle();
    expect(actions.reorderChunks).not.toHaveBeenCalled();
    expect(toasts.showToast).not.toHaveBeenCalled();
  });
});

describe("a first date that is refused late", () => {
  const refusedLate = async () => {
    has([step("a", null)]);
    let refuse!: (error: Error) => void;
    actions.updateChunk.mockReturnValueOnce(new Promise((_resolve, reject) => (refuse = reject)));
    render(<Window />);
    await openDate("a");
    await choose(tomorrow);
    await settle();
    expect(timeOf("a")).toHaveFocus();
    return () => act(async () => refuse(new WriteRejectedError("no", { code: "invalid_input" } as never)));
  };
  it("gives the focus of its 시간 to the calendar button", async () => {
    await (await refusedLate())();
    await settle();
    expect(dateOf("a")).toHaveFocus();
  });
  it("leaves it where the user has gone", async () => {
    const refuse = await refusedLate();
    const field = screen.getByRole("textbox", { name: "단계 추가…" });
    act(() => field.focus());
    await refuse();
    await settle();
    expect(field).toHaveFocus();
  });
});

describe("a refusal that comes late", () => {
  const late = () => {
    let refuse!: (error: Error) => void;
    actions.updateChunk.mockReturnValueOnce(new Promise((_resolve, reject) => (refuse = reject)));
    return () => refuse(new WriteRejectedError("no", { code: "invalid_input" } as never));
  };
  const date = async (id: string) => {
    await openDate(id);
    await choose(tomorrow);
    await settle();
  };

  it("does not take the focus from the title of the same step", async () => {
    has([step("a", null)]);
    const refuse = late();
    render(<Window />);
    await date("a");
    await act(async () => void fireEvent.click(screen.getByText("A")));
    const title = screen.getByRole("textbox", { name: "제목" });
    expect(title).toHaveFocus();
    await act(async () => refuse());
    await settle();
    expect(title).toHaveFocus();
  });

  it("gives the focus of the date's × to the calendar button", async () => {
    has([step("a", null)]);
    const refuse = late();
    render(<Window />);
    await date("a");
    act(() => button("'A' 날짜 지우기").focus());
    await act(async () => refuse());
    await settle();
    expect(dateOf("a")).toHaveFocus();
  });

  it("leaves the list where the user has scrolled it", async () => {
    has([step("a", null)]);
    const refuse = late();
    render(<Window />);
    await date("a");
    const seen = vi.fn();
    Element.prototype.scrollIntoView = seen;
    document.querySelector('[data-slot="step-scroll"] [data-slot="scroll-viewport"]')!.scrollTop = 90;
    await act(async () => refuse());
    await settle();
    expect(dateOf("a")).toHaveFocus();
    expect(seen).not.toHaveBeenCalled();
    // @ts-expect-error jsdom has none
    delete Element.prototype.scrollIntoView;
  });

  it("gives the focus to the step that had it, of two refused together", async () => {
    has([step("a", null), step("b", null)]);
    const refusals = [late()];
    render(<Window />);
    await date("a");
    refusals.push(late());
    await date("b");
    await act(async () => refusals.forEach((refuse) => refuse()));
    await settle();
    expect(dateOf("b")).toHaveFocus();
  });

  it("gives it to the date that comes back after its ×", async () => {
    has([step("a", 2)]);
    const refuse = late();
    render(<Window />);
    await press("'A' 날짜 지우기");
    await settle();
    await act(async () => refuse());
    await settle();
    expect(dateOf("a")).toHaveAttribute("data-slot", "deadline-pill");
    expect(dateOf("a")).toHaveFocus();
  });
});

it("moves no row under a press", async () => {
  has([step("a", 2), step("b", 5), step("c", null)]);
  const answer = slowly();
  render(<Window />);
  await openDate("c");
  await choose(tomorrow);
  await settle();
  let over!: () => void;
  pressing.over = new Promise((resolve) => (over = resolve));
  await act(async () => answer());
  await settle();
  expect(order()).toBe("abc");
  await act(async () => over());
  pressing.over = Promise.resolve();
  await settle();
  expect(order()).toBe("cab");
});

describe("dates on their way together", () => {
  it("are placed by one order, once the last has its answer", async () => {
    has([step("a", 2), step("b", 5), step("c", null), step("d", null)]);
    const answer = slowly();
    render(<Window />);
    for (const id of ["c", "d"]) {
      await openDate(id);
      await choose(tomorrow);
      await settle();
    }
    expect(actions.reorderChunks).not.toHaveBeenCalled();
    await act(async () => answer());
    await settle();
    expect(order()).toBe("cdab");
    expect(actions.reorderChunks).toHaveBeenCalledOnce();
  });

  it("send no order for a step whose later time is unknown", async () => {
    has([step("a", 2), step("b", 5), step("c", null)]);
    const answer = slowly();
    render(<Window />);
    await openDate("c");
    await choose(tomorrow);
    await settle();
    await openTime("c");
    await act(async () => answer());
    await typeHour("8");
    actions.updateChunk.mockRejectedValueOnce(new WriteOutcomeUnknownError(null));
    await endTime();
    await settle();
    expect(actions.reorderChunks).not.toHaveBeenCalled();
  });

  it("do not take an open question's place with a refusal", async () => {
    has([step("a", null), step("b", null)]);
    let refuse!: (error: Error) => void;
    actions.updateChunk.mockReturnValueOnce(new Promise((_resolve, reject) => (refuse = reject)));
    render(<Window />);
    await openDate("a");
    await choose(tomorrow);
    await settle();
    await openDate("b");
    await choose(week);
    actions.readParents.mockResolvedValueOnce({ task: { ...account().task, deadline: at(0) }, project: account().project });
    await act(async () => refuse(conflict("bits")));
    expect(screen.getByRole("alertdialog")).toHaveTextContent("단계 'B'의 날짜가");
    expect(toasts.showToast).toHaveBeenCalledExactlyOnceWith(toastCopy.rolledBackDeadline, "A");
  });

  describe("while the window's own question is open", () => {
    /** As the window's head draws it. */
    const openOther = () => {
      const other = document.body.appendChild(document.createElement("div"));
      other.setAttribute("role", "alertdialog");
      other.dataset.state = "open";
      onTestFinished(() => other.remove());
      return other;
    };

    it("ask nothing over it: a toast tells the refusal", async () => {
      has([step("a", null)]);
      let refuse!: (error: Error) => void;
      actions.updateChunk.mockReturnValueOnce(new Promise((_resolve, reject) => (refuse = reject)));
      render(<Window />);
      await openDate("a");
      await choose(tomorrow);
      await settle();
      const other = openOther();
      actions.readParents.mockResolvedValueOnce({ task: { ...account().task, deadline: at(0) }, project: account().project });
      await act(async () => refuse(conflict("bits")));
      await settle();
      expect(screen.getAllByRole("alertdialog", { hidden: true })).toEqual([other]);
      expect(toasts.showToast).toHaveBeenCalledExactlyOnceWith(toastCopy.rolledBackDeadline, "A");
    });

    it("take no focus behind it once a step's question is answered", async () => {
      has([step("a", null)]);
      render(<Window />);
      await openDate("a");
      await choose(week);
      openOther();
      await press("취소");
      await settle();
      expect(dateOf("a")).not.toHaveFocus();
    });
  });
});

describe("a small window whose button goes away", () => {
  it("holds nothing and does not open again: the time's, when the date is refused under it", async () => {
    has([step("a", 2), step("b", 5), step("c", null), step("d", null)]);
    let refuse!: (error: Error) => void;
    actions.updateChunk.mockReturnValueOnce(new Promise((_resolve, reject) => (refuse = reject)));
    render(<Window />);
    await openDate("c");
    await choose(tomorrow);
    await openTime("c");
    await act(async () => refuse(new WriteRejectedError("no", { code: "invalid_input" } as never)));
    await settle();
    await openDate("d");
    await choose(tomorrow);
    await settle();
    expect(order()).toBe("dabc");
    await openDate("c");
    await choose(tomorrow);
    await settle();
    expect(screen.queryByRole("textbox", { name: "시" })).toBeNull();
  });

  it("holds nothing: the date's, when another tab dates the step", async () => {
    has([step("a", 2), step("b", 5), step("c", null), step("d", null)]);
    render(<Window />);
    await openDate("c");
    act(() => patch("c", { time: at(6), timeAllDay: true }));
    await openDate("d");
    await choose(tomorrow);
    await settle();
    expect(order()).toBe("dabc");
  });
});

describe("the user who has gone on", () => {
  const field = () => screen.getByRole("textbox", { name: "단계 추가…" });
  it("keeps the focus in the field for a new step when a typed time is refused", async () => {
    has([step("a", 7)], { deadline: at(7, 9), deadlineAllDay: false }, { deadline: at(7, 9), deadlineAllDay: false });
    render(<Window />);
    await openTime("a");
    await typeHour("17");
    await act(async () => field().focus());
    await waitFor(() => expect(document.querySelector('[data-part="reason"]')).not.toBeNull());
    await settle();
    expect(field()).toHaveFocus();
  });

  it("hears of a date whose question a later choice for another step took away", async () => {
    has([step("a", null), step("b", 2)]);
    let refuse!: (error: Error) => void;
    actions.updateChunk.mockReturnValueOnce(new Promise((_resolve, reject) => (refuse = reject)));
    render(<Window />);
    await openDate("a");
    await choose(tomorrow);
    await openTime("b");
    await typeHour("10");
    actions.readParents.mockResolvedValueOnce({ task: { ...account().task, deadline: at(0) }, project: account().project });
    let over!: () => void;
    pressing.over = new Promise((resolve) => (over = resolve));
    await endTime();
    await act(async () => refuse(conflict("bits")));
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    await act(async () => over());
    pressing.over = Promise.resolve();
    await settle();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(dateOf("a")).toHaveAttribute("data-slot", "step-action");
    expect(toasts.showToast).toHaveBeenCalledExactlyOnceWith(toastCopy.rolledBackDeadline, "A");
    expect(saved().at(-1)).toEqual(["b", at(2, 10), false, false]);
  });

  it("sends nothing until the press that closed the time's window is over, and a date chosen by it wins", async () => {
    has([step("a", 2)]);
    render(<Window />);
    let over!: () => void;
    pressing.over = new Promise((resolve) => (over = resolve));
    await openTime("a");
    await typeHour("10");
    await endTime();
    expect(saved()).toEqual([]);
    await press("'A' 날짜 지우기");
    await act(async () => over());
    pressing.over = Promise.resolve();
    await settle();
    expect(saved()).toEqual([["a", null, false, false]]);
  });

  it("is not asked about a step that another tab has deleted", async () => {
    has([step("a", null)]);
    render(<Window />);
    await openDate("a");
    await choose(week);
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    act(() => change({ steps: [] }));
    await settle();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    act(() => change({ task: { ...account().task, deadline: at(30) } }));
    await settle();
    expect(actions.updateChunk).not.toHaveBeenCalled();
  });

  it("hears nothing of an older date's refusal once a newer one was sent", async () => {
    has([step("a", null)]);
    let refuse!: (error: Error) => void;
    actions.updateChunk.mockReturnValueOnce(new Promise((_resolve, reject) => (refuse = reject)));
    render(<Window />);
    await openDate("a");
    await choose(tomorrow);
    await settle();
    await openDate("a");
    await choose(/^오늘/);
    await settle();
    // By then it would be asked about.
    actions.readParents.mockResolvedValueOnce({ task: { ...account().task, deadline: at(0) }, project: account().project });
    await act(async () => refuse(conflict("bits")));
    await settle();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    expect(toasts.showToast).not.toHaveBeenCalled();
    expect(account().steps[0].time).toBe(at(0));
  });

  it("asks when a time is cleared, and when another day under a time is later", async () => {
    has([step("a", 6, { time: at(6, 10), timeAllDay: false })], { deadline: at(6, 12), deadlineAllDay: false });
    render(<Window />);
    await press("'A' 시간 지우기");
    expect(screen.getByRole("alertdialog")).toHaveTextContent("오후 12:00 → 종일");
    await press("취소");
    await settle();
    await openDate("a");
    await choose(week);
    await press("함께 조정");
    await settle();
    expect(saved()).toEqual([["a", at(7, 10), false, true]]);
  });

  it("gets a toast, not a question, for a refusal after the window has closed", async () => {
    has([step("a", null)]);
    let refuse!: (error: Error) => void;
    actions.updateChunk.mockReturnValueOnce(new Promise((_resolve, reject) => (refuse = reject)));
    actions.readParents.mockResolvedValueOnce({ task: { ...account().task, deadline: at(0) }, project: account().project });
    const { unmount } = render(<Window />);
    await openDate("a");
    await choose(tomorrow);
    unmount();
    await act(async () => refuse(conflict("bits")));
    await settle();
    expect(toasts.showToast).toHaveBeenCalledExactlyOnceWith(toastCopy.rolledBackDeadline, "A");
  });
});

it("sends no typed time of a step that is being deleted as the window closes", async () => {
  has([step("a", 2)]);
  actions.deleteChunk.mockImplementation(() => new Promise(() => {}));
  const { unmount } = render(<Window />);
  await openTime("a");
  await typeHour("10");
  await press("'A' 삭제");
  unmount();
  await settle();
  expect(actions.updateChunk).not.toHaveBeenCalled();
});

it("places a dated step once a delete without an answer is over", async () => {
  has([step("a", 3), step("b", null), step("c", null)]);
  let end!: (error: Error) => void;
  actions.deleteChunk.mockReturnValueOnce(new Promise((_resolve, reject) => (end = reject)));
  render(<Window />);
  await press("'C' 삭제");
  await openDate("b");
  await choose(tomorrow);
  await settle();
  expect(actions.reorderChunks).not.toHaveBeenCalled();
  await act(async () => end(new WriteOutcomeUnknownError(null)));
  await settle();
  expect(order()).toBe("bac");
  expect(toasts.showToast).not.toHaveBeenCalled();
});

it("takes a date for a step whose delete had no answer", async () => {
  has([step("a", null)]);
  actions.deleteChunk.mockRejectedValueOnce(new WriteOutcomeUnknownError(null));
  render(<Window />);
  await press("'A' 삭제");
  await openDate("a");
  await choose(tomorrow);
  expect(saved()).toEqual([["a", at(1), true, false]]);
});
