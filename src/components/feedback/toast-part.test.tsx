import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { setToastPaused } from "@/lib/feedback/toast-pause";
import { ToastPart } from "./toast-part";

afterEach(cleanup);

// The toast part (DESIGN_TOKENS Visual Stage Contract "Fixed `data-*` slots"; Task 282): the content
// of every toast inside sonner's stack. The look lives in `src/app/parts.css`.

describe("ToastPart slots", () => {
  it("draws the toast surface with its text", () => {
    render(<ToastPart tone="success" text="Restored “A”." language="en" />);
    const surface = screen.getByText("Restored “A”.").closest("[data-surface]");
    expect(surface).toHaveAttribute("data-surface", "toast");
  });

  it.each([
    ["success", null],
    ["warning", null],
    ["failure", "fail"],
  ] as const)("tone %s sets data-tone %s", (tone, slot) => {
    render(<ToastPart tone={tone} text="Text" language="en" />);
    const surface = screen.getByText("Text").closest("[data-surface]");
    if (slot === null) expect(surface).not.toHaveAttribute("data-tone");
    else expect(surface).toHaveAttribute("data-tone", slot);
  });

  it.each([
    ["success", undefined, "check"],
    ["warning", undefined, "exclamation"],
    ["failure", undefined, "exclamation"],
    ["warning", "wifi-off", "wifi-off"],
    ["success", "trash", "trash"],
  ] as const)("tone %s with glyph %s shows the %s icon, hidden from screen readers", (tone, glyph, icon) => {
    const { container } = render(<ToastPart tone={tone} glyph={glyph} text="Text" language="en" />);
    const box = container.querySelector("[data-toast-icon]");
    expect(box).toHaveAttribute("data-toast-icon", icon);
    expect(box).toHaveAttribute("aria-hidden", "true");
  });

  it.each(["success", "warning", "failure"] as const)("gives a %s its close part, and no line when it only informs", (tone) => {
    const { container } = render(<ToastPart tone={tone} text="Text" language="en" />);
    expect(screen.getByRole("button", { name: "Close" })).toHaveAttribute("data-part", "close");
    expect(container.querySelector('[data-part="timer"]')).toBeNull();
  });

  it("names the close in the language the toast was raised in", () => {
    render(<ToastPart tone="failure" text="Text" language="ko" />);
    expect(screen.getByRole("button", { name: "닫기" })).toBeInTheDocument();
  });

  it("closes through its handler", () => {
    const onClose = vi.fn();
    render(<ToastPart tone="failure" text="Text" language="en" onClose={onClose} />);
    fireEvent.click(screen.getByRole("button", { name: "Close" }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("ToastPart with an action", () => {
  const timer = { duration: 6000, run: 0 };
  const line = (container: HTMLElement) => container.querySelector<HTMLElement>('[data-part="timer"]');

  it("draws the action as a button part, the close beside it and the line, hidden from screen readers", () => {
    const onPress = vi.fn();
    const { container } = render(
      <ToastPart tone="success" glyph="trash" text="Moved" language="en" action={{ label: "Undo", onPress }} timer={timer} />,
    );
    const button = screen.getByRole("button", { name: "Undo" });
    expect(button).toHaveAttribute("data-part", "button");
    expect(screen.getByRole("button", { name: "Close" })).toBeInTheDocument();
    expect(line(container)).toHaveAttribute("aria-hidden", "true");
    expect(line(container)?.firstElementChild).toHaveStyle({ animationDuration: "6000ms" });
    fireEvent.click(button);
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it("stops the line while the toasts are paused", () => {
    const { container } = render(<ToastPart tone="success" text="Moved" language="en" timer={timer} />);
    expect(line(container)).not.toHaveAttribute("data-paused");
    act(() => setToastPaused("pointer", true));
    expect(line(container)).toHaveAttribute("data-paused");
    act(() => setToastPaused("pointer", false));
    expect(line(container)).not.toHaveAttribute("data-paused");
  });

  it("puts the line where the clock is on each pause and resume", () => {
    // jsdom has no Web Animations.
    const animation = { currentTime: 0 };
    Object.assign(HTMLElement.prototype, { getAnimations: () => [animation] });
    let left = 6000;
    render(<ToastPart tone="success" text="Moved" language="en" timer={{ ...timer, remaining: () => left }} />);
    left = 4500;
    act(() => setToastPaused("pointer", true));
    expect(animation.currentTime).toBe(1500);
    animation.currentTime = 5800;
    act(() => setToastPaused("pointer", false));
    expect(animation.currentTime).toBe(1500);
    Reflect.deleteProperty(HTMLElement.prototype, "getAnimations");
  });

  it("starts a new line for a new run, and keeps it otherwise", () => {
    const part = (run: number, text: string) => <ToastPart tone="success" text={text} language="en" timer={{ duration: 6000, run }} />;
    const { container, rerender } = render(part(0, "A"));
    const first = line(container);
    rerender(part(0, "B"));
    expect(line(container)).toBe(first);
    rerender(part(1, "B"));
    expect(line(container)).not.toBe(first);
  });

  it("shows only the Undoing sentence while it undoes, in the toast's language", () => {
    const { container } = render(
      <ToastPart tone="failure" text="Failed" language="ko" action={{ label: "재시도", onPress: vi.fn() }} timer={timer} undoing />,
    );
    expect(container).toHaveTextContent("되돌리는 중…");
    expect(container).not.toHaveTextContent("Failed");
    expect(screen.queryByRole("button")).toBeNull();
    expect(line(container)).toBeNull();
    expect(container.querySelector("[data-surface]")).not.toHaveAttribute("data-tone");
    expect(container.querySelector('[data-toast-icon="loader"]')).toBeInTheDocument();
  });

  // `detail` is 0 for Enter and Space and counts the clicks of a pointer.
  it.each([
    ["a key press keeps focus in the toast", 0, true],
    ["a pointer press lets focus leave the stack", 1, false],
  ])("%s", (_label, detail, kept) => {
    render(
      <ol>
        <li data-sonner-toast="" data-testid="toast" tabIndex={0}>
          <ToastPart tone="success" text="Moved" language="en" action={{ label: "Undo", onPress: vi.fn() }} timer={timer} />
        </li>
      </ol>,
    );
    const button = screen.getByRole("button", { name: "Undo" });
    button.focus();
    fireEvent.click(button, { detail });
    expect(document.activeElement).toBe(kept ? screen.getByTestId("toast") : document.body);
  });

  it.each(["its close", "the toast itself"])("a pointer press lets focus leave from %s too", (where) => {
    render(
      <ol>
        <li data-sonner-toast="" data-testid="toast" tabIndex={0}>
          <ToastPart tone="success" text="Moved" language="en" action={{ label: "Undo", onPress: vi.fn() }} timer={timer} />
        </li>
      </ol>,
    );
    (where === "its close" ? screen.getByRole("button", { name: "Close" }) : screen.getByTestId("toast")).focus();
    fireEvent.click(screen.getByRole("button", { name: "Undo" }), { detail: 1 });
    expect(document.activeElement).toBe(document.body);
  });
});
