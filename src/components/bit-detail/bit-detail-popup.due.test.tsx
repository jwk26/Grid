import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { addDays, startOfDay } from "date-fns";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { WriteRejectedError } from "@/lib/db/write-errors";
import { markReported } from "@/lib/db/write-failure";
import type { Bit, Node } from "@/types";

// The date row of the task window with the real small windows (SPEC Bit Detail Popup, Deadline): what is saved, and when.

const useBitDetailMock = vi.hoisted(() => vi.fn());
/** Outside a drawing. */
const readNow = useBitDetailMock;
const updateBitMock = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock("@/hooks/use-bit-detail", () => ({ useBitDetail: useBitDetailMock }));
vi.mock("@/hooks/use-bit-detail-actions", () => ({ useBitDetailActions: () => ({ readParent: async () => null, readTask: async () => { const { bit, chunks, parentNode } = readNow(); return bit && { bit, steps: chunks, project: parentNode }; }, readTaskAgain: async () => ({ error: null, task: { bit: readNow().bit, steps: readNow().chunks, project: readNow().parentNode }, place: {}, isRedated: false }), updateBit: updateBitMock, moveToTrash: vi.fn() }) }));
vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });

const { BitDetailPopup } = await import("./bit-detail-popup");

// A Monday, whatever day the suite runs: on a Saturday the list has no 일주일 뒤 (SPEC, The date button).
const NOW = new Date(2027, 0, 4, 10);
const at = (day: number, hours = 0, minutes = 0) => addDays(startOfDay(NOW), day).setHours(hours, minutes, 0, 0);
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

beforeEach(() => {
  vi.useFakeTimers({ now: NOW, toFake: ["Date"] });
  shows(bitWith());
});
afterEach(() => {
  cleanup();
  updateBitMock.mockReset().mockResolvedValue(undefined);
  vi.useRealTimers();
});

describe("the task window's date row", () => {
  it("saves a suggested date at once, keeping the time that was given", async () => {
    shows(bitWith({ deadline: at(3, 15), deadlineAllDay: false }));
    render(<BitDetailPopup />);
    await act(async () => void fireEvent.click(document.querySelector('[data-slot="deadline-pill"]')!));
    await act(async () => void fireEvent.click(screen.getByRole("menuitemradio", { name: /^내일/ })));
    expect(saved()).toEqual([{ deadline: at(1, 15), deadlineAllDay: false }]);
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

  it("makes one save of a typed digit and the suggested time that is pressed next, by mouse and by touch", async () => {
    for (const isTouch of [false, true]) {
      updateBitMock.mockClear();
      const { unmount } = render(<BitDetailPopup />);
      await openTime();
      type("시", "1");
      const row = screen.getByRole("menuitemradio", { name: "오후 3:00" });
      if (isTouch) {
        // A tap: the finger is up before the focus moves, and the click comes last.
        fireEvent.pointerDown(row, { pointerType: "touch" });
        fireEvent.pointerUp(row, { pointerType: "touch" });
        await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 80))));
        await act(async () => row.focus());
        await act(async () => {});
        await act(async () => void fireEvent.click(row));
      } else {
        fireEvent.pointerDown(row, { pointerType: "mouse" });
        await act(async () => {});
        fireEvent.pointerUp(row, { pointerType: "mouse" });
        await act(async () => void fireEvent.click(row));
      }
      await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 80))));
      expect(saved()).toEqual([{ deadline: at(3, 15), deadlineAllDay: false }]);
      unmount();
    }
  });

  it("saves the date's × that is pressed over an open time, and not the time", async () => {
    render(<BitDetailPopup />);
    await openTime();
    type("시", "17");
    const clear = button("마감 지우기");
    fireEvent.pointerDown(clear, { pointerType: "mouse" });
    await act(async () => {});
    fireEvent.pointerUp(clear, { pointerType: "mouse" });
    await act(async () => void fireEvent.click(clear));
    await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 80))));
    expect(saved()).toEqual([{ deadline: null, deadlineAllDay: false }]);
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

  it("asks about a time later than the project's once it is finished, and 취소 brings the old one back to its button", async () => {
    shows(bitWith(), parentWith({ deadline: at(3, 12), deadlineAllDay: false }));
    render(<BitDetailPopup />);
    act(() => button("시간").focus());
    await openTime();
    type("시", "17");
    expect(screen.queryByRole("alertdialog")).toBeNull();
    await closeTime();
    expect(screen.getByRole("alertdialog")).toHaveTextContent("오후 12:00 → 오후 5:00");
    await act(async () => void fireEvent.click(button("취소")));
    expect(saved()).toEqual([]);
    expect(button("시간")).toHaveFocus();
    // For half a second the keys that would answer it do nothing, in the next test too.
    await act(async () => void (await new Promise((resolve) => setTimeout(resolve, 550))));
  });

  it("asks when a time is cleared, and when another day under a time is later than the project's", async () => {
    shows(bitWith({ deadline: at(3, 10), deadlineAllDay: false }), parentWith({ deadline: at(3, 12), deadlineAllDay: false }));
    render(<BitDetailPopup />);
    await act(async () => void fireEvent.click(button("시간 지우기")));
    expect(screen.getByRole("alertdialog")).toHaveTextContent("오후 12:00 → 종일");
    await act(async () => void fireEvent.click(button("취소")));
    await act(async () => void fireEvent.click(document.querySelector('[data-slot="deadline-pill"]')!));
    await act(async () => void fireEvent.click(screen.getByRole("menuitemradio", { name: /^일주일 뒤/ })));
    await act(async () => void fireEvent.click(button("함께 조정")));
    expect(updateBitMock.mock.calls).toEqual([["b1", { deadline: at(7, 10), deadlineAllDay: false }, { report: false, extendParent: true }]]);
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
  const pill = () => document.querySelector('[data-slot="task-parent-due"]')!;

  it("stands beside its project's name, to read only", () => {
    shows(bitWith(), parentWith({ title: "사이트 개편", deadline: at(14, 18), deadlineAllDay: false }));
    render(<BitDetailPopup />);
    expect(pill()).toHaveTextContent(/^프로젝트 마감 \d+월 \d+일$/);
    expect(pill().parentElement).toHaveTextContent("사이트 개편");
    expect(pill()).not.toHaveAttribute("data-urgency");
    expect(pill()).not.toHaveAttribute("tabindex");
  });

  it.each([7, 1, 0, -1])("stays the day without a colour however near it is (%s days away)", (days) => {
    shows(bitWith(), parentWith({ deadline: at(days), deadlineAllDay: true }));
    render(<BitDetailPopup />);
    expect(pill()).toHaveTextContent(/^프로젝트 마감 (\d{4}년 )?\d+월 \d+일$/);
    expect(pill()).not.toHaveAttribute("data-urgency");
  });

  it("names its year a year or more away", () => {
    shows(bitWith(), parentWith({ deadline: at(800), deadlineAllDay: true }));
    render(<BitDetailPopup />);
    expect(pill()).toHaveTextContent(/^프로젝트 마감 \d{4}년 \d+월 \d+일$/);
  });

  it("is absent without one, and its project's name stays; an idea has neither", () => {
    shows(bitWith(), parentWith({ title: "사이트 개편" }));
    const { rerender } = render(<BitDetailPopup />);
    expect(pill()).toBeNull();
    expect(screen.getByText("사이트 개편")).toBeInTheDocument();
    shows(bitWith(), parentWith({ title: "Inbox", systemRole: "inbox" }));
    rerender(<BitDetailPopup />);
    expect(screen.queryByText("Inbox")).toBeNull();
  });
});
