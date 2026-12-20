import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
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
  ] as const)("tone %s with glyph %s shows the %s icon, hidden from screen readers", (tone, glyph, icon) => {
    const { container } = render(<ToastPart tone={tone} glyph={glyph} text="Text" language="en" />);
    const box = container.querySelector("[data-toast-icon]");
    expect(box).toHaveAttribute("data-toast-icon", icon);
    expect(box).toHaveAttribute("aria-hidden", "true");
  });

  it("gives warnings and failures a close part and successes none", () => {
    const { rerender } = render(<ToastPart tone="success" text="Text" language="en" />);
    expect(screen.queryByRole("button")).toBeNull();
    rerender(<ToastPart tone="warning" text="Text" language="en" />);
    expect(screen.getByRole("button", { name: "Close" })).toHaveAttribute("data-part", "close");
    rerender(<ToastPart tone="failure" text="Text" language="en" />);
    expect(screen.getByRole("button", { name: "Close" })).toHaveAttribute("data-part", "close");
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
