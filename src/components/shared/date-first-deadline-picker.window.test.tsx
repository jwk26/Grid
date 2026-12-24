import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { useLocaleStore } from "@/stores/locale-store";
import { DateFirstDeadlinePicker } from "./date-first-deadline-picker";

// The deadline row of the create window (SPEC Create and edit windows, Deadline), in Korean.

type Value = { deadline: number | null; deadlineAllDay: boolean };
const changes = vi.fn();
function Row({ start, readOnly = false }: { start: Value; readOnly?: boolean }) {
  const [value, setValue] = useState(start);
  return (
    <RedrawnScreen>
      <DateFirstDeadlinePicker variant="window" readOnly={readOnly} value={value} onChange={(next) => { changes(next); setValue(next); }} />
    </RedrawnScreen>
  );
}
const NONE: Value = { deadline: null, deadlineAllDay: false };
const today = () => new Date(new Date().setHours(0, 0, 0, 0));
const last = () => changes.mock.lastCall?.[0] as Value;
const button = (name: string | RegExp) => screen.getByRole("button", { name });

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  useLocaleStore.setState({ language: "ko" });
});
afterEach(() => { cleanup(); changes.mockClear(); vi.unstubAllGlobals(); });

describe("the deadline row of the window", () => {
  it("starts with 오늘, 일주일 뒤 and 날짜, and no time to choose", () => {
    render(<Row start={NONE} />);
    expect(screen.getAllByRole("button").map((one) => one.textContent)).toEqual(["오늘", "일주일 뒤", "날짜"]);
  });

  it("makes a date alone all day, seven days from today for 일주일 뒤, and then offers 시간", () => {
    render(<Row start={NONE} />);
    fireEvent.click(button("일주일 뒤"));
    const week = today();
    week.setDate(week.getDate() + 7);
    expect(last()).toEqual({ deadline: week.getTime(), deadlineAllDay: true });
    expect(button("시간")).toBeInTheDocument();
    fireEvent.click(button("마감 지우기"));
    expect(last()).toEqual(NONE);
    expect(screen.queryByRole("button", { name: "시간" })).toBeNull();
  });

  it("shows the date also for 오늘, and each × clears its own value and gives the button beside it the focus", () => {
    render(<Row start={{ deadline: today().setHours(17, 30), deadlineAllDay: false }} />);
    const date = `${today().getMonth() + 1}월 ${today().getDate()}일`;
    expect(screen.getAllByRole("button").map((one) => one.getAttribute("aria-label") ?? one.textContent)).toEqual([
      "오늘", "일주일 뒤", date, "마감 지우기", "오후 5:30", "시간 지우기",
    ]);
    fireEvent.click(button("시간 지우기"));
    expect(last()).toEqual({ deadline: today().getTime(), deadlineAllDay: true });
    expect(button("시간")).toHaveFocus();
    expect(screen.queryByRole("button", { name: "시간 지우기" })).toBeNull();
    fireEvent.click(button("마감 지우기"));
    expect(last()).toEqual(NONE);
    expect(button("날짜")).toHaveFocus();
  });

  it("clears nothing while it is read-only", () => {
    render(<Row readOnly start={{ deadline: today().setHours(17, 30), deadlineAllDay: false }} />);
    fireEvent.click(button("시간 지우기"));
    fireEvent.click(button("마감 지우기"));
    expect(changes).not.toHaveBeenCalled();
  });

  it("stays all day when the small window closes with no time given", async () => {
    render(<Row start={{ deadline: today().getTime(), deadlineAllDay: true }} />);
    fireEvent.click(button("시간"));
    expect(screen.queryByRole("button", { name: "시간 지우기" })).toBeNull();
    fireEvent.keyDown(await screen.findByLabelText("시"), { key: "Enter" });
    await waitFor(() => expect(screen.queryByLabelText("시")).toBeNull());
    expect(changes).not.toHaveBeenCalled();
  });

  it("opens on the month of the chosen day", async () => {
    render(<Row start={{ deadline: new Date(2030, 2, 17).getTime(), deadlineAllDay: true }} />);
    fireEvent.click(button("3월 17일"));
    expect(await screen.findByRole("grid", { name: "2030년 3월" })).toBeInTheDocument();
  });

  it("closes the calendar when the chosen day is pressed again", async () => {
    render(<Row start={{ deadline: today().getTime(), deadlineAllDay: true }} />);
    fireEvent.click(button(/\d+월 \d+일/));
    fireEvent.click((await screen.findByRole("dialog")).querySelector('[data-slot="calendar-day"][data-selected]')!);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(changes).not.toHaveBeenCalled();
  });

  it("keeps a time that was given when another day is chosen", async () => {
    render(<Row start={{ deadline: today().setHours(17, 30), deadlineAllDay: false }} />);
    fireEvent.click(button("일주일 뒤"));
    const week = today();
    week.setDate(week.getDate() + 7);
    expect(last()).toEqual({ deadline: week.setHours(17, 30), deadlineAllDay: false });
  });

  it("takes a time, and 시간 지우기 keeps the date, all day again", async () => {
    render(<Row start={{ deadline: today().getTime(), deadlineAllDay: true }} />);
    fireEvent.click(button("시간"));
    fireEvent.change(await screen.findByLabelText("시"), { target: { value: "17" } });
    fireEvent.change(screen.getByLabelText("분"), { target: { value: "00" } });
    expect(last()).toEqual({ deadline: new Date(today().setHours(17)).getTime(), deadlineAllDay: false });
    fireEvent.click(button("시간 지우기"));
    expect(last()).toEqual({ deadline: today().getTime(), deadlineAllDay: true });
    expect(button("시간")).toBeInTheDocument();
  });
});
