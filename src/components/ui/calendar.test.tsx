import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { useLocaleStore } from "@/stores/locale-store";
import { Calendar } from "./calendar";

// The date picker's calendar (Task 282): its day cells carry the state slots of the vocabulary
// (`data-selected`, `data-today`, `data-dim` for a day outside the month, `data-disabled`), and its
// caption, weekday heads and day names come from the Task 280 formatter in the screen language.

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date(2026, 11, 20, 12, 0));
  useLocaleStore.setState({ language: "ko" });
});

afterEach(() => {
  cleanup();
  vi.useRealTimers();
});

const SELECTED = new Date(2026, 11, 24);

function dayButton(day: string) {
  return document.querySelector<HTMLButtonElement>(`[data-slot="calendar-day"][data-iso="${day}"]`);
}

describe("Calendar slots", () => {
  it("marks the selected day, today and a day outside the month", () => {
    render(<Calendar mode="single" selected={SELECTED} month={new Date(2026, 11, 1)} />);
    expect(dayButton("2026-12-24")).toHaveAttribute("data-selected", "");
    expect(dayButton("2026-12-24")).not.toHaveAttribute("data-today");
    expect(dayButton("2026-12-20")).toHaveAttribute("data-today", "");
    expect(dayButton("2026-12-20")).not.toHaveAttribute("data-selected");
    expect(dayButton("2027-01-02")).toHaveAttribute("data-dim", "");
    expect(dayButton("2026-12-21")).not.toHaveAttribute("data-dim");
  });

  it("keeps a selected day of the next month both selected and dim", () => {
    render(<Calendar mode="single" selected={new Date(2027, 0, 1)} month={new Date(2026, 11, 1)} />);
    expect(dayButton("2027-01-01")).toHaveAttribute("data-selected", "");
    expect(dayButton("2027-01-01")).toHaveAttribute("data-dim", "");
  });

  it("gives the month arrows their slot", () => {
    render(<Calendar mode="single" month={new Date(2026, 11, 1)} />);
    const arrows = document.querySelectorAll('[data-slot="calendar-nav"]');
    expect(arrows).toHaveLength(2);
    for (const arrow of arrows) expect(arrow.tagName).toBe("BUTTON");
  });

  it("marks a disabled day", () => {
    render(
      <Calendar mode="single" month={new Date(2026, 11, 1)} disabled={new Date(2026, 11, 22)} />,
    );
    expect(dayButton("2026-12-22")).toHaveAttribute("data-disabled", "");
  });

  it("speaks English outside a redrawn screen", () => {
    render(<Calendar mode="single" selected={SELECTED} month={new Date(2026, 11, 1)} />);
    expect(screen.getByText("December 2026")).toBeInTheDocument();
    expect(Array.from(document.querySelectorAll("thead th"), (head) => head.textContent)).toEqual([
      "Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat",
    ]);
    expect(dayButton("2026-12-24")).toHaveAccessibleName("Dec 24, 2026, selected");
    expect(dayButton("2026-12-25")).toHaveAccessibleName("Dec 25, 2026");
    expect(dayButton("2026-12-20")).toHaveAccessibleName("Today · Dec 20, 2026");
  });

  it("speaks the device language inside a redrawn screen", () => {
    render(
      <RedrawnScreen>
        <Calendar mode="single" selected={SELECTED} month={new Date(2026, 11, 1)} />
      </RedrawnScreen>,
    );
    expect(screen.getByText("2026년 12월")).toBeInTheDocument();
    expect(Array.from(document.querySelectorAll("thead th"), (head) => head.textContent)).toEqual([
      "일", "월", "화", "수", "목", "금", "토",
    ]);
    expect(dayButton("2026-12-24")).toHaveAccessibleName("2026년 12월 24일, selected");
    expect(dayButton("2026-12-20")).toHaveAccessibleName("오늘 · 2026년 12월 20일");
  });
});
