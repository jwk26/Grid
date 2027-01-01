import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { Home } from "lucide-react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useEscapeLayer } from "@/hooks/use-escape-layers";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";
import { SidebarEntry, type SidebarEntryProps } from "./sidebar-entry";

// The balloon of an entry of the rail, with the real tooltip part (Phase 70, Task 324).

vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });

// jsdom never matches it.
let isKeyboard = false;
const matches = Element.prototype.matches;

beforeEach(() => {
  isKeyboard = false;
  vi.spyOn(Element.prototype, "matches").mockImplementation(function (this: Element, selector: string) {
    return selector === ":focus-visible" ? isKeyboard && this === document.activeElement : matches.call(this, selector);
  });
});
afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  useToastAnchorStore.getState().reset();
});

const Entry = (props: Partial<SidebarEntryProps>) => <SidebarEntry icon={Home} label="휴지통" sidebarKey="trash" {...props} />;
const entry = () => screen.getByRole("button");
const balloon = () => screen.queryByRole("tooltip");
// Radix opens it a moment after the pointer came.
const point = async () => {
  fireEvent.pointerMove(entry(), { pointerType: "mouse" });
  await act(() => new Promise((resolve) => setTimeout(resolve, 5)));
};
const focusByKey = () => {
  isKeyboard = true;
  act(() => entry().focus());
};

describe("the balloon of the rail", () => {
  it("shows the name while the pointer is on the entry", async () => {
    render(<Entry />);
    expect(balloon()).toBeNull();
    await point();
    expect(balloon()).toHaveTextContent("휴지통");
    fireEvent.pointerLeave(entry());
    expect(balloon()).toBeNull();
  });

  it("shows on the keyboard's focus, and not on a focus that a press or a closing window gives", () => {
    render(<Entry />);
    act(() => entry().focus());
    expect(balloon()).toBeNull();
    act(() => entry().blur());
    focusByKey();
    expect(balloon()).toBeInTheDocument();
  });

  it("stays when the focus scrolls the rail, and goes when the wheel does", async () => {
    render(<div data-testid="rail"><Entry /></div>);
    focusByKey();
    fireEvent.scroll(screen.getByTestId("rail"));
    expect(balloon()).toBeInTheDocument();
    // The wheel, while the keyboard's focus stays.
    await act(() => new Promise((resolve) => requestAnimationFrame(resolve)));
    fireEvent.scroll(screen.getByTestId("rail"));
    expect(balloon()).toBeNull();
    act(() => entry().blur());
    // Pressed before: it has the focus, but not the keyboard's.
    isKeyboard = false;
    act(() => entry().focus());
    await point();
    expect(balloon()).toBeInTheDocument();
    fireEvent.scroll(screen.getByTestId("rail"));
    expect(balloon()).toBeNull();
  });

  it("closes on Esc though the focus stays", () => {
    render(<Entry />);
    focusByKey();
    fireEvent.keyDown(document, { key: "Escape" });
    expect(balloon()).toBeNull();
  });

  it("does not open during a drag of the Grid or the Calendar, and one that is open goes", async () => {
    render(<Entry />);
    await point();
    act(() => useToastAnchorStore.getState().setDragActive(true));
    expect(balloon()).toBeNull();
    cleanup();
    render(<Entry />);
    await point();
    expect(balloon()).toBeNull();
    // Nor does one asked for during the drag come after it.
    act(() => useToastAnchorStore.getState().setDragActive(false));
    expect(balloon()).toBeNull();
  });

  it("does not open during a drag of the Ideas page", async () => {
    const Drag = () => (useEscapeLayer(true, "triage-drag"), null);
    render(<><Drag /><Entry /></>);
    await point();
    expect(balloon()).toBeNull();
  });

  it("does not show while the entry's own window is open", async () => {
    const { rerender } = render(<Entry />);
    await point();
    rerender(<Entry isOpen />);
    expect(balloon()).toBeNull();
    rerender(<Entry isMenuOpen />);
    expect(balloon()).toBeNull();
    expect(entry()).not.toHaveAttribute("data-pressed");
  });

  it("shows none where it is left out", async () => {
    render(<Entry balloon={null} />);
    await point();
    expect(balloon()).toBeNull();
  });

  it("says another balloon in place of the name, and a marked name to assistive technology alone", async () => {
    render(<Entry balloon="오프라인이에요." markedName="휴지통. 오프라인이에요." />);
    await point();
    expect(balloon()).toHaveTextContent(/^오프라인이에요\.$/);
    expect(entry()).toHaveAccessibleName("휴지통. 오프라인이에요.");
    expect(entry()).toHaveAccessibleDescription("");
  });

  it("does not say the name twice", async () => {
    render(<Entry />);
    await point();
    expect(entry()).toHaveAccessibleDescription("");
  });
});

describe("a balloon that is held back", () => {
  it.each([
    ["a window", { isOpen: true }],
    ["a menu", { isMenuOpen: true }],
    ["being left out", { balloon: null }],
  ])("does not come once %s is over and the pointer has gone", async (_, reason) => {
    // Open before it, and asked for during it.
    const { rerender } = render(<Entry />);
    await point();
    rerender(<Entry {...reason} />);
    fireEvent.pointerLeave(entry());
    rerender(<Entry />);
    expect(balloon()).toBeNull();
    rerender(<Entry {...reason} />);
    await point();
    fireEvent.pointerLeave(entry());
    rerender(<Entry />);
    expect(balloon()).toBeNull();
    // The next pointer gets it.
    await point();
    expect(balloon()).toBeInTheDocument();
  });

  it("does not come back after a drag by key during which the pointer left", async () => {
    render(<Entry />);
    await point();
    act(() => useToastAnchorStore.getState().setDragActive(true));
    fireEvent.pointerLeave(entry());
    act(() => useToastAnchorStore.getState().setDragActive(false));
    expect(balloon()).toBeNull();
  });
});

describe("an entry of the rail", () => {
  it("is the page in view, or open, never both by one property", () => {
    const { rerender } = render(<Entry isCurrent />);
    expect(entry()).toHaveAttribute("aria-current", "page");
    expect(entry()).not.toHaveAttribute("data-pressed");
    rerender(<Entry isOpen />);
    expect(entry()).not.toHaveAttribute("aria-current");
    expect(entry()).toHaveAttribute("data-pressed");
  });

  it("is pressed once by a held key", () => {
    render(<Entry />);
    expect(fireEvent.keyDown(entry(), { key: "Enter" })).toBe(true);
    expect(fireEvent.keyDown(entry(), { key: "Enter", repeat: true })).toBe(false);
    fireEvent.keyUp(entry(), { key: "Enter" });
  });
});
