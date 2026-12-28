import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { useLocaleStore } from "@/stores/locale-store";
import { ENTER_SEQUENCE, pressEnter } from "@/lib/locale/ime-test-utils";
import { DateFirstDeadlinePicker } from "./date-first-deadline-picker";

// The deadline row (SPEC Create and edit windows, Deadline), in Korean unless a test says otherwise.

type Value = { deadline: number | null; deadlineAllDay: boolean };
const changes = vi.fn();
function Row({ start, readOnly = false }: { start: Value; readOnly?: boolean }) {
  const [value, setValue] = useState(start);
  return (
    <RedrawnScreen>
      <DateFirstDeadlinePicker readOnly={readOnly} value={value} onChange={(next) => { changes(next); setValue(next); }} />
    </RedrawnScreen>
  );
}
const NONE: Value = { deadline: null, deadlineAllDay: false };
const today = () => new Date(new Date().setHours(0, 0, 0, 0));
const last = () => changes.mock.lastCall?.[0] as Value;
const button = (name: string | RegExp) => screen.getByRole("button", { name });
const rows = () => [...document.querySelectorAll<HTMLElement>('[role^="menuitem"]')];
const row = (name: RegExp) => screen.getByRole("menuitemradio", { name });
const openDate = () => fireEvent.click(document.querySelector('[data-slot="deadline-pill"]')!);
const pickDay = (name: RegExp) => { openDate(); fireEvent.click(row(name)); };

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  useLocaleStore.setState({ language: "ko" });
});
// A press far away ends the watch for the second press of a double click.
const forget = () => { fireEvent.pointerDown(document.body, { clientX: 500 }); fireEvent.pointerUp(document.body); };
afterEach(() => { forget(); cleanup(); changes.mockClear(); vi.unstubAllGlobals(); vi.useRealTimers(); });

describe("the deadline row", () => {
  it("starts with 날짜 alone, and no time to choose", () => {
    render(<Row start={NONE} />);
    expect(screen.getAllByRole("button").map((one) => one.textContent)).toEqual(["날짜"]);
  });

  it("makes a date alone all day, seven days from today for 일주일 뒤, and then offers 시간", () => {
    vi.useFakeTimers({ now: new Date(2027, 0, 4), toFake: ["Date"] });
    render(<Row start={NONE} />);
    pickDay(/^일주일 뒤/);
    const week = today();
    week.setDate(week.getDate() + 7);
    expect(last()).toEqual({ deadline: week.getTime(), deadlineAllDay: true });
    expect(button("시간")).toBeInTheDocument();
    fireEvent.click(button("마감 지우기"));
    expect(last()).toEqual(NONE);
    expect(screen.queryByRole("button", { name: "시간" })).toBeNull();
  });

  it("each × clears its own value and gives the button beside it the focus", () => {
    render(<Row start={{ deadline: today().setHours(17, 30), deadlineAllDay: false }} />);
    const date = `${today().getMonth() + 1}월 ${today().getDate()}일`;
    expect(screen.getAllByRole("button").map((one) => one.getAttribute("aria-label") ?? one.textContent)).toEqual([date, "마감 지우기", "오후 5:30", "시간 지우기"]);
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
    fireEvent.click(button("2030년 3월 17일"));
    fireEvent.click(screen.getByRole("menuitem", { name: "달력에서 고르기…" }));
    expect(await screen.findByRole("grid", { name: "2030년 3월" })).toBeInTheDocument();
  });

  it("closes the calendar when the chosen day is pressed again", async () => {
    render(<Row start={{ deadline: today().getTime(), deadlineAllDay: true }} />);
    fireEvent.click(button(/\d+월 \d+일/));
    fireEvent.click(screen.getByRole("menuitem", { name: "달력에서 고르기…" }));
    fireEvent.click((await screen.findByRole("dialog")).querySelector('[data-slot="calendar-day"][data-selected]')!);
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(changes).not.toHaveBeenCalled();
  });

  it("keeps a time that was given when another day is chosen", async () => {
    render(<Row start={{ deadline: today().setHours(17, 30), deadlineAllDay: false }} />);
    pickDay(/^내일/);
    const next = today();
    next.setDate(next.getDate() + 1);
    expect(last()).toEqual({ deadline: next.setHours(17, 30), deadlineAllDay: false });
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

  describe("the small window for a time", () => {
    const done = vi.fn();
    const open = async (start: Value) => {
      function Timed() {
        const [value, setValue] = useState(start);
        return (
          <RedrawnScreen>
            <DateFirstDeadlinePicker value={value} onTimeDone={done} onChange={(next, isTyping) => { changes(next, isTyping); setValue(next); }} />
          </RedrawnScreen>
        );
      }
      done.mockClear();
      render(<Timed />);
      fireEvent.click(button(start.deadlineAllDay ? "시간" : /오전|오후/));
      await screen.findByLabelText("시");
    };
    const field = (name: string) => screen.getByLabelText<HTMLInputElement>(name);
    const type = (name: string, value: string) => fireEvent.change(field(name), { target: { value } });
    const day = (): Value => ({ deadline: today().getTime(), deadlineAllDay: true });
    const timed = (hour: number, minute = 0): Value => ({ deadline: today().setHours(hour, minute), deadlineAllDay: false });

    it("takes an hour alone as on the hour, and says each digit as typing", async () => {
      await open(day());
      type("시", "9");
      expect(changes).toHaveBeenLastCalledWith(timed(9), true);
      type("분", "3");
      type("분", "30");
      expect(last()).toEqual(timed(9, 30));
    });

    it("takes no minute before its hour, no 25, no 75 and no letter", async () => {
      await open(day());
      type("분", "3");
      expect(field("분")).toHaveValue("");
      type("시", "2");
      type("시", "25");
      expect(field("시")).toHaveValue("2");
      type("분", "7");
      type("분", "75");
      expect(field("분")).toHaveValue("7");
      type("시", "1e");
      expect(field("시")).toHaveValue("1");
      expect(last()).toEqual(timed(1, 7));
    });

    it("has no time once the hour is emptied, all day again", async () => {
      await open(timed(17, 30));
      type("시", "");
      expect(field("분")).toHaveValue("");
      expect(last()).toEqual(day());
    });

    it.each([
      ["Enter", () => fireEvent.keyDown(field("시"), { key: "Enter" })],
      ["Esc", () => fireEvent.keyDown(field("시"), { key: "Escape" })],
      ["its ×", () => fireEvent.click(button("시간 지우기"))],
    ])("says once that it closed, by %s, with what stood before", async (_label, close) => {
      await open(timed(17, 30));
      type("시", "18");
      close();
      await waitFor(() => expect(screen.queryByLabelText("시")).toBeNull());
      expect(done).toHaveBeenCalledExactlyOnceWith(timed(17, 30));
    });

    it("lists five times, and one of them is told once and closes, after a digit too", async () => {
      for (const digit of ["", "1"]) {
        changes.mockClear();
        await open(day());
        expect(screen.getAllByRole("menuitemradio").map(({ textContent }) => textContent)).toEqual(["오전 9:00", "오후 12:00", "오후 3:00", "오후 6:00", "오후 9:00"]);
        if (digit) type("시", digit);
        fireEvent.click(row(/^오후 3:00/));
        await waitFor(() => expect(screen.queryByLabelText("시")).toBeNull());
        expect(changes.mock.calls.filter(([, isTyping]) => !isTyping)).toEqual([[timed(15), undefined]]);
        expect(done).toHaveBeenCalledExactlyOnceWith(day());
        cleanup();
      }
    });

    it("gives Tab the time that was typed, once it is one of them", async () => {
      await open(day());
      const stops = () => screen.getAllByRole("menuitemradio").filter(({ tabIndex }) => tabIndex === 0).map(({ textContent }) => textContent);
      expect(stops()).toEqual(["오전 9:00"]);
      type("시", "15");
      expect(stops()).toEqual(["오후 3:00"]);
    });

    it("marks the time that is set, and pressed again it says nothing", async () => {
      await open(timed(15));
      expect(screen.getAllByRole("menuitemradio", { checked: true }).map(({ textContent }) => textContent)).toEqual(["오후 3:00"]);
      fireEvent.click(row(/^오후 3:00/));
      await waitFor(() => expect(screen.queryByLabelText("시")).toBeNull());
      expect(changes).not.toHaveBeenCalled();
    });

    it("closes for an Enter in a field, but not for one that ends a composition", async () => {
      await open(day());
      type("시", "9");
      for (const kind of ENTER_SEQUENCE) {
        expect(done).not.toHaveBeenCalled();
        pressEnter(field("시"), kind);
      }
      expect(done).toHaveBeenCalledOnce();
    });
  });
});

describe("the date's list", () => {
  const on = (...at: [number, number, number, number?, number?]) => vi.useFakeTimers({ now: new Date(...at), toFake: ["Date"] });
  const at = (month: number, date: number): Value => ({ deadline: new Date(2027, month, date).getTime(), deadlineAllDay: true });

  it.each([
    [1, ["오늘1월 1일 (금)", "내일1월 2일 (토)", "일주일 뒤1월 8일 (금)"]],
    [2, ["오늘1월 2일 (토)", "내일1월 3일 (일)", "다음 주말1월 9일 (토)"]],
    [3, ["오늘1월 3일 (일)", "내일1월 4일 (월)", "다음 주말1월 9일 (토)", "일주일 뒤1월 10일 (일)"]],
    [4, ["오늘1월 4일 (월)", "내일1월 5일 (화)", "이번 주말1월 9일 (토)", "일주일 뒤1월 11일 (월)"]],
  ])("on 1월 %s일", (date, expected) => {
    on(2027, 0, date, 10);
    render(<Row start={NONE} />);
    openDate();
    expect(rows().map(({ textContent }) => textContent)).toEqual([...expected, "달력에서 고르기…"]);
  });

  it("opens on the first row or the marked one, moves by the arrows and stops at its ends", () => {
    on(2027, 0, 1, 10);
    render(<Row start={NONE} />);
    openDate();
    expect(row(/^오늘/)).toHaveFocus();
    const key = (name: string) => fireEvent.keyDown(document.activeElement!, { key: name });
    key("ArrowUp");
    expect(row(/^오늘/)).toHaveFocus();
    key("ArrowDown");
    expect(row(/^내일/)).toHaveFocus();
    expect(rows().filter(({ tabIndex }) => tabIndex === 0)).toEqual([row(/^내일/)]);
    key("End");
    key("ArrowDown");
    expect(screen.getByRole("menuitem")).toHaveFocus();
    key("Home");
    key("ArrowDown");
    fireEvent.click(document.activeElement!);
    expect(changes.mock.calls).toEqual([[at(0, 2)]]);
    openDate();
    expect(row(/^내일/)).toHaveFocus();
    expect(row(/^내일/)).toBeChecked();
    fireEvent.click(row(/^내일/));
    expect(changes).toHaveBeenCalledOnce();
  });

  it("gives the day that a row shows, over midnight too", () => {
    on(2027, 0, 1, 23, 59);
    render(<Row start={NONE} />);
    openDate();
    on(2027, 0, 2, 0, 1);
    fireEvent.click(row(/^내일/));
    expect(last()).toEqual(at(0, 2));
    openDate();
    expect(row(/^오늘/)).toHaveTextContent("1월 2일");
  });

  it("gives its place to the calendar, which has the focus, and is back the next time", async () => {
    on(2027, 0, 1, 10);
    render(<Row start={at(0, 20)} />);
    openDate();
    fireEvent.click(screen.getByRole("menuitem"));
    const chosen = () => document.querySelector('[data-slot="calendar-day"][data-selected]');
    await waitFor(() => expect(chosen()).toHaveFocus());
    expect(screen.queryByRole("menu")).toBeNull();
    fireEvent.keyDown(chosen()!, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
    expect(changes).not.toHaveBeenCalled();
    openDate();
    expect(screen.getByRole("menu")).toBeInTheDocument();
  });

  it("chooses no day for the second press of a double click on the row that opens the calendar", async () => {
    on(2027, 0, 1, 10);
    render(<Row start={at(0, 20)} />);
    openDate();
    const press = (target: Element, detail: number) => {
      fireEvent.pointerDown(target);
      fireEvent.mouseDown(target, { detail });
      fireEvent.pointerUp(target);
      fireEvent.mouseUp(target, { detail });
      fireEvent.click(target, { detail });
    };
    press(screen.getByRole("menuitem"), 1);
    const other = () => document.querySelector('[data-iso="2027-01-13"]')!;
    press(other(), 2);
    expect(changes).not.toHaveBeenCalled();
    expect(other()).toBeInTheDocument();
    // By the keyboard it counts at once.
    fireEvent.click(other(), { detail: 0 });
    expect(last()).toEqual(at(0, 13));
  });

  it("lets nothing behind have the second press of a double click on a day or on a ×", () => {
    on(2027, 0, 1, 10);
    const behind = vi.fn();
    render(<><button onPointerDown={behind} type="button">behind</button><Row start={at(0, 20)} /></>);
    const second = () => { fireEvent.pointerDown(screen.getByText("behind")); fireEvent.click(screen.getByText("behind"), { detail: 2 }); };
    openDate();
    fireEvent.click(screen.getByRole("menuitem"));
    forget();
    fireEvent.click(document.querySelector('[data-iso="2027-01-13"]')!, { detail: 1 });
    second();
    forget();
    fireEvent.click(button("마감 지우기"), { detail: 1 });
    second();
    expect(changes).toHaveBeenCalledTimes(2);
    expect(behind).not.toHaveBeenCalled();
  });

  it("turns a month for each press of its arrow, however fast", () => {
    on(2027, 0, 1, 10);
    render(<Row start={at(0, 20)} />);
    openDate();
    fireEvent.click(screen.getByRole("menuitem"));
    for (let detail = 1; detail <= 3; detail += 1) {
      const next = screen.getByRole("button", { name: /Next Month/ });
      // A press that is swallowed is stopped on the window, before its button.
      const heard = vi.fn();
      next.addEventListener("click", heard, { once: true });
      fireEvent.pointerDown(next);
      fireEvent.click(next, { detail });
      expect(heard).toHaveBeenCalledOnce();
    }
    expect(screen.getByRole("grid", { name: "2027년 4월" })).toBeInTheDocument();
  });

  it("takes a held Enter or Esc for one press", () => {
    on(2027, 0, 1, 10);
    render(<Row start={NONE} />);
    openDate();
    for (const key of ["Enter", "Escape"]) {
      fireEvent.keyDown(row(/^내일/), { key });
      // What has the focus by now hears no repeat.
      expect(fireEvent.keyDown(document.body, { key, repeat: true })).toBe(false);
      fireEvent.keyUp(document.body, { key });
      if (key === "Enter") continue;
      expect(changes).not.toHaveBeenCalled();
    }
  });

  it("takes no row once it is read-only", () => {
    on(2027, 0, 1, 10);
    const { rerender } = render(<RedrawnScreen><DateFirstDeadlinePicker value={NONE} onChange={changes} /></RedrawnScreen>);
    openDate();
    rerender(<RedrawnScreen><DateFirstDeadlinePicker readOnly value={NONE} onChange={changes} /></RedrawnScreen>);
    fireEvent.click(row(/^내일/));
    expect(changes).not.toHaveBeenCalled();
  });

  it("is placed anew when the calendar takes the list's place, and scrolls where there is no room", () => {
    on(2027, 0, 1, 10);
    const rect = (over: Partial<DOMRect>) => ({ top: 0, bottom: 0, left: 0, right: 0, width: 0, height: 0, x: 0, y: 0, toJSON: () => null, ...over }) as DOMRect;
    const right = window.innerWidth;
    let bottom = window.innerHeight - 230;
    const spy = vi.spyOn(Element.prototype, "getBoundingClientRect").mockImplementation(function (this: Element) {
      if (this.matches('[data-surface="dialog"]')) return rect({ right });
      return this.matches('[data-slot="deadline-pill"]') ? rect({ top: bottom - 28, bottom }) : rect({});
    });
    render(<div data-surface="dialog"><Row start={at(0, 20)} /></div>);
    const content = () => document.querySelector<HTMLElement>('[data-slot="popover-content"]')!;
    openDate();
    // The list has room under its button, the calendar has none on either side.
    expect(content()).not.toHaveAttribute("data-compact");
    fireEvent.click(screen.getByRole("menuitem"));
    expect(content()).toHaveAttribute("data-compact");
    fireEvent.click(document.querySelector('[data-iso="2027-01-20"]')!);
    bottom = window.innerHeight - 116;
    openDate();
    expect(content()).toHaveAttribute("data-compact");
    expect(content().style.maxHeight).toBe("100px");
    spy.mockRestore();
  });

  it("speaks English outside a redrawn screen", () => {
    on(2027, 0, 4, 10);
    render(<DateFirstDeadlinePicker value={{ deadline: new Date(2026, 3, 20, 17, 5).getTime(), deadlineAllDay: false }} onChange={changes} />);
    expect(screen.getAllByRole("button").map((one) => one.getAttribute("aria-label") ?? one.textContent)).toEqual(["Apr 20", "Clear due date", "5:05 PM", "Clear time"]);
    openDate();
    expect(rows().map(({ textContent }) => textContent)).toEqual(["TodayMon, Jan 4", "TomorrowTue, Jan 5", "This weekendSat, Jan 9", "In a weekMon, Jan 11", "Choose from calendar…"]);
  });

  it("does not open the time's window by itself with a new date, once the old one went from under it", async () => {
    const row = (value: Value) => <RedrawnScreen><DateFirstDeadlinePicker onChange={changes} value={value} /></RedrawnScreen>;
    const dated = { deadline: today().getTime(), deadlineAllDay: true };
    const { rerender } = render(row(dated));
    fireEvent.click(button("시간"));
    expect(await screen.findByLabelText("시")).toBeInTheDocument();
    rerender(row(NONE));
    rerender(row(dated));
    expect(screen.queryByLabelText("시")).toBeNull();
  });
});
