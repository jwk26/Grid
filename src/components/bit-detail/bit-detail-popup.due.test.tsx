import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { addDays, startOfToday } from "date-fns";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { WriteRejectedError } from "@/lib/db/write-errors";
import { markReported } from "@/lib/db/write-failure";
import type { Bit, Node } from "@/types";

// The date row of the task window with the real small windows (SPEC Bit Detail Popup, Deadline): what is saved, and when.

const useBitDetailMock = vi.hoisted(() => vi.fn());
const updateBitMock = vi.hoisted(() => vi.fn(async () => undefined));
const nodeCounts = vi.hoisted(() => ({ nodes: new Map<string, object>() }));
vi.mock("@/hooks/use-bit-detail", () => ({ useBitDetail: useBitDetailMock }));
vi.mock("@/hooks/use-bit-detail-actions", () => ({ useBitDetailActions: () => ({ updateBit: updateBitMock, moveToTrash: vi.fn() }) }));
vi.mock("@/hooks/use-card-counts", () => ({ useCardCounts: () => nodeCounts }));
vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });

const { BitDetailPopup } = await import("./bit-detail-popup");

const at = (day: number, hours = 0, minutes = 0) => addDays(startOfToday(), day).setHours(hours, minutes, 0, 0);
const bitWith = (over: Partial<Bit> = {}) =>
  ({ ...baseEntities.bit, id: "b1", title: "Task", status: "active", deadline: at(3), deadlineAllDay: true, deletedAt: null, archivedAt: null, ...over }) as Bit;
const parentWith = (over: Partial<Node> = {}) => ({ ...baseEntities.node, id: "n1", level: 0, systemRole: null, deadline: null, ...over }) as Node;
const shows = (bit: Bit | null, parentNode: Node | null = parentWith()) =>
  useBitDetailMock.mockReturnValue({ bit, chunks: [], parentNode, isOpen: bit !== null, unavailable: false, close: vi.fn() });

const button = (name: string | RegExp) => screen.getByRole("button", { name, hidden: true });
const openTime = (name: string | RegExp = "시간") => act(async () => void fireEvent.click(button(name)));
const type = (label: "시" | "분", value: string) => fireEvent.change(screen.getByRole("textbox", { name: label, hidden: true }), { target: { value } });
const closeTime = () => act(async () => void fireEvent.keyDown(screen.getByRole("textbox", { name: "시" }), { key: "Enter" }));
const saved = () => updateBitMock.mock.calls.map((call) => (call as unknown[])[1]);

beforeEach(() => shows(bitWith()));
afterEach(() => {
  cleanup();
  updateBitMock.mockReset().mockResolvedValue(undefined);
  nodeCounts.nodes = new Map();
});

describe("the task window's date row", () => {
  it("saves a date and a shortcut at once, each keeping the time that was given", async () => {
    shows(bitWith({ deadline: at(3, 15), deadlineAllDay: false }));
    render(<BitDetailPopup />);
    await act(async () => void fireEvent.click(button("일주일 뒤")));
    expect(saved()).toEqual([{ deadline: at(7, 15), deadlineAllDay: false }]);
  });

  it("saves a typed time once, when its small window closes, and no digit of it", async () => {
    render(<BitDetailPopup />);
    await openTime();
    type("시", "1");
    type("시", "17");
    expect(button(/오후 5:00/)).toBeInTheDocument();
    expect(saved()).toEqual([]);
    await closeTime();
    expect(saved()).toEqual([{ deadline: at(3, 17), deadlineAllDay: false }]);
  });

  it("saves nothing when the time was typed back, or nothing was typed", async () => {
    render(<BitDetailPopup />);
    await openTime();
    type("시", "17");
    type("시", "");
    await closeTime();
    await openTime();
    await closeTime();
    expect(saved()).toEqual([]);
  });

  it("clears the date with its time, or the time alone", async () => {
    shows(bitWith({ deadline: at(3, 15), deadlineAllDay: false }));
    render(<BitDetailPopup />);
    await act(async () => void fireEvent.click(button("시간 지우기")));
    await act(async () => void fireEvent.click(button("마감 지우기")));
    expect(saved()).toEqual([{ deadline: at(3), deadlineAllDay: true }, { deadline: null, deadlineAllDay: false }]);
  });

  it("makes one save of a time and the date that is pressed next, by mouse and by touch", async () => {
    for (const isTouch of [false, true]) {
      updateBitMock.mockClear();
      const { unmount } = render(<BitDetailPopup />);
      await openTime();
      type("시", "17");
      const today = button("오늘");
      if (isTouch) {
        // A tap: the finger is up before the focus moves, which closes the small window, and the click comes last.
        fireEvent.pointerDown(today, { pointerType: "touch" });
        fireEvent.pointerUp(today, { pointerType: "touch" });
        await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 80))));
        await act(async () => today.focus());
        await act(async () => {});
        await act(async () => void fireEvent.click(today));
      } else {
        fireEvent.pointerDown(today, { pointerType: "mouse" });
        await act(async () => {});
        fireEvent.pointerUp(today, { pointerType: "mouse" });
        await act(async () => void fireEvent.click(today));
      }
      await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 80))));
      expect(saved()).toEqual([{ deadline: at(0, 17), deadlineAllDay: false }]);
      unmount();
    }
  });

  it("does not bring a time back that its own × clears while it is typed", async () => {
    render(<BitDetailPopup />);
    await openTime();
    type("시", "17");
    await act(async () => void fireEvent.click(button("시간 지우기")));
    await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 80))));
    expect(saved()).toEqual([]);
    expect(button("시간")).toBeInTheDocument();
  });

  it("saves a typed time to its own task when the window goes with the small one open", async () => {
    const { rerender } = render(<BitDetailPopup />);
    await openTime();
    type("시", "17");
    shows(null);
    await act(async () => rerender(<BitDetailPopup />));
    shows(bitWith({ id: "b2", deadline: null, deadlineAllDay: false }));
    await act(async () => rerender(<BitDetailPopup />));
    expect(updateBitMock.mock.calls).toEqual([["b1", { deadline: at(3, 17), deadlineAllDay: false }]]);
    expect(screen.queryByRole("button", { name: /오후 5:00/ })).toBeNull();
  });

  it("asks today's question about a time later than the parent's, once it is finished", async () => {
    shows(bitWith(), parentWith({ deadline: at(3, 12), deadlineAllDay: false }));
    updateBitMock.mockRejectedValueOnce(Object.assign(new Error("late"), { name: "DeadlineConflictError" }));
    render(<BitDetailPopup />);
    await openTime();
    type("시", "17");
    expect(updateBitMock).not.toHaveBeenCalled();
    await closeTime();
    expect(screen.getByRole("dialog")).not.toHaveAttribute("data-app-role", "task-window");
    // For half a second the keys that would answer it do nothing, in the next test too.
    await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 550))));
  });

  it("shows the stored time again when its save is refused", async () => {
    updateBitMock.mockRejectedValueOnce(markReported(new WriteRejectedError("rejected", { code: "rejected" } as never)));
    render(<BitDetailPopup />);
    await openTime();
    type("시", "17");
    await closeTime();
    expect(button("시간")).toBeInTheDocument();
  });
});

describe("the parent's deadline", () => {
  const pill = () => screen.getByRole("note");

  it("stands beside its project's name, named, and can be reached by key for its tooltip", async () => {
    shows(bitWith(), parentWith({ title: "사이트 개편", deadline: at(14, 18), deadlineAllDay: false }));
    nodeCounts.nodes = new Map([["n1", { done: 0, counted: 1, allDone: false }]]);
    render(<BitDetailPopup />);
    expect(pill()).toHaveTextContent(/^\d+월 \d+일 마감$/);
    expect(pill().parentElement).toHaveTextContent("사이트 개편");
    expect(pill()).toHaveAccessibleName(/^상위 마감: /);
    expect(pill()).not.toHaveAttribute("data-urgency");
    await act(async () => pill().focus());
    expect(screen.getByRole("tooltip")).toHaveTextContent("상위 프로젝트의 마감일이에요");
  });

  it.each([[false, "soon"], [true, null]])("has its card's colour, none once all in it is done (%s)", (allDone, urgency) => {
    shows(bitWith(), parentWith({ deadline: at(2), deadlineAllDay: true }));
    nodeCounts.nodes = new Map([["n1", { done: 1, counted: 1, allDone }]]);
    render(<BitDetailPopup />);
    expect(pill().getAttribute("data-urgency")).toBe(urgency);
  });

  it("is absent without one, and its project's name stays; an idea has neither", () => {
    shows(bitWith(), parentWith({ title: "사이트 개편" }));
    const { rerender } = render(<BitDetailPopup />);
    expect(screen.queryByRole("note")).toBeNull();
    expect(screen.getByText("사이트 개편")).toBeInTheDocument();
    shows(bitWith(), parentWith({ title: "Inbox", systemRole: "inbox" }));
    rerender(<BitDetailPopup />);
    expect(screen.queryByText("Inbox")).toBeNull();
  });
});
