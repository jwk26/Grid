import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { startOfDay, startOfToday } from "date-fns";
import type { ComponentPropsWithoutRef, PropsWithChildren } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ENTER_SEQUENCE, pressEnter } from "@/lib/locale/ime-test-utils";

type DivProps = PropsWithChildren<ComponentPropsWithoutRef<"div">>;

function MockFragment({ children }: PropsWithChildren) {
  return <>{children}</>;
}

function MockDiv({ children, ...props }: DivProps) {
  return <div {...props}>{children}</div>;
}

vi.mock("@/components/ui/popover", () => ({
  Popover: MockFragment,
  PopoverTrigger: MockFragment,
  PopoverContent: MockDiv,
}));

vi.mock("@/components/ui/calendar", () => ({
  Calendar: ({
    onSelect,
  }: {
    onSelect?: (date: Date | undefined) => void;
  }) => (
    <button onClick={() => onSelect?.(new Date(2026, 9, 24))} type="button">
      Choose October 24
    </button>
  ),
}));

const { DateFirstDeadlinePicker } = await import(
  "@/components/shared/date-first-deadline-picker"
);

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(new Date(2026, 3, 11, 8, 0));
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  vi.useRealTimers();
});

describe("DateFirstDeadlinePicker", () => {
  it("sets the Today shortcut as an all-day deadline", () => {
    const onChange = vi.fn();

    render(
      <DateFirstDeadlinePicker
        value={{ deadline: null, deadlineAllDay: false }}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Today" }));

    expect(onChange).toHaveBeenCalledWith({
      deadline: startOfToday().getTime(),
      deadlineAllDay: true,
    });
  });

  it("selects a custom date as an all-day deadline", () => {
    const onChange = vi.fn();

    render(
      <DateFirstDeadlinePicker
        value={{ deadline: null, deadlineAllDay: false }}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Choose October 24" }));

    expect(onChange).toHaveBeenCalledWith({
      deadline: startOfDay(new Date(2026, 9, 24)).getTime(),
      deadlineAllDay: true,
    });
  });

  it("uses the current deadline date when applying a time", () => {
    const onChange = vi.fn();
    const baseDeadline = startOfDay(new Date(2026, 9, 24)).getTime();

    render(
      <DateFirstDeadlinePicker
        value={{ deadline: baseDeadline, deadlineAllDay: true }}
        onChange={onChange}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Pick time" }));
    fireEvent.change(screen.getByLabelText("Hour"), {
      target: { value: "2" },
    });
    fireEvent.change(screen.getByLabelText("Minute"), {
      target: { value: "30" },
    });

    expect(onChange).toHaveBeenLastCalledWith({
      deadline: new Date(2026, 9, 24, 2, 30).getTime(),
      deadlineAllDay: false,
    });
  });

  it("prefers onClear when provided", () => {
    const onChange = vi.fn();
    const onClear = vi.fn();

    render(
      <DateFirstDeadlinePicker
        value={{
          deadline: new Date(2026, 9, 24, 14, 30).getTime(),
          deadlineAllDay: false,
        }}
        onChange={onChange}
        onClear={onClear}
      />,
    );

    fireEvent.click(screen.getByRole("button", { name: "Clear deadline" }));

    expect(onClear).toHaveBeenCalledTimes(1);
    expect(onChange).not.toHaveBeenCalled();
  });
});

describe("DateFirstDeadlinePicker composition guard", () => {
  // The Popover is mocked as always open, so the close is not observable here; the applied time is.
  it.each(["Hour", "Minute"])(
    "%s: Enter during IME composition does nothing; the Enter after composition acts once",
    (label) => {
      const onChange = vi.fn();
      const baseDeadline = startOfDay(new Date(2026, 9, 24)).getTime();
      render(
        <DateFirstDeadlinePicker
          value={{ deadline: baseDeadline, deadlineAllDay: true }}
          onChange={onChange}
        />,
      );
      fireEvent.click(screen.getByRole("button", { name: "Pick time" }));
      const field = screen.getByLabelText(label);
      fireEvent.change(screen.getByLabelText("Hour"), { target: { value: "2" } });
      fireEvent.change(screen.getByLabelText("Minute"), { target: { value: "30" } });
      onChange.mockClear();

      for (const kind of ENTER_SEQUENCE) {
        pressEnter(field, kind);
        expect(onChange).toHaveBeenCalledTimes(kind === "plain" ? 1 : 0);
      }
      expect(onChange).toHaveBeenCalledWith({
        deadline: new Date(2026, 9, 24, 2, 30).getTime(),
        deadlineAllDay: false,
      });
    },
  );
});

// Task 282: the pills' slots and the formatted pills in the screen language.
const { RedrawnScreen } = await import("@/components/layout/redrawn-screen");
const { useLocaleStore } = await import("@/stores/locale-store");

describe("DateFirstDeadlinePicker slots and language", () => {
  it("marks the shortcut that is on and leaves the other at rest", () => {
    render(
      <DateFirstDeadlinePicker
        value={{ deadline: startOfToday().getTime(), deadlineAllDay: true }}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: "Today" })).toHaveAttribute("data-selected", "");
    expect(screen.getByRole("button", { name: "Today" })).toHaveAttribute("data-slot", "deadline-pill");
    expect(screen.getByRole("button", { name: "In a week" })).not.toHaveAttribute("data-selected");
    expect(screen.getByRole("button", { name: "Pick time" })).toHaveAttribute("data-slot", "deadline-icon");
  });

  it("shows the date and time pills in English outside a redrawn screen", () => {
    useLocaleStore.setState({ language: "ko" });
    render(
      <DateFirstDeadlinePicker
        value={{ deadline: new Date(2026, 3, 20, 17, 5).getTime(), deadlineAllDay: false }}
        onChange={vi.fn()}
      />,
    );
    expect(screen.getByRole("button", { name: "Apr 20" })).toHaveAttribute("data-selected", "");
    expect(screen.getByRole("button", { name: "5:05 PM" })).toHaveAttribute("data-selected", "");
    expect(screen.getByRole("button", { name: "Today" })).toBeInTheDocument();
  });

  it("shows them in the device language inside a redrawn screen", () => {
    useLocaleStore.setState({ language: "ko" });
    render(
      <RedrawnScreen>
        <DateFirstDeadlinePicker
          value={{ deadline: new Date(2026, 3, 20, 17, 5).getTime(), deadlineAllDay: false }}
          onChange={vi.fn()}
        />
      </RedrawnScreen>,
    );
    expect(screen.getByRole("button", { name: "4월 20일" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "오후 5:05" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "오늘" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "일주일 뒤" })).toBeInTheDocument();
  });
});
