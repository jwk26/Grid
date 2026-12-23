import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps, ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useSearchStore } from "@/stores/search-store";
import { ContextMenu, ContextMenuContent, ContextMenuItem, ContextMenuTrigger } from "@/components/ui/context-menu";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";
import { isDialogLayerOpen } from "@/lib/dialog-layer";
import { CommandPalette } from "./command-palette";

type MotionDivProps = ComponentProps<"div"> & {
  animate?: unknown;
  exit?: unknown;
  initial?: unknown;
  transition?: unknown;
  variants?: unknown;
};

type MotionButtonProps = ComponentProps<"button"> & {
  whileTap?: unknown;
};

const presence = vi.hoisted(() => ({ isPresent: true }));
vi.mock("motion/react", () => ({
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
  motion: {
    button: ({ whileTap, ...props }: MotionButtonProps) => (
      <button data-motion-while-tap={whileTap ? "present" : "absent"} {...props} />
    ),
    div: ({ animate, exit, initial, transition, variants, ...props }: MotionDivProps) => (
      <div
        data-motion-animate={String(animate)}
        data-motion-exit={String(exit)}
        data-motion-initial={String(initial)}
        data-motion-transition={transition ? "present" : "absent"}
        data-motion-variants={variants ? "present" : "absent"}
        {...props}
      />
    ),
  },
  useIsPresent: () => presence.isPresent,
  useReducedMotion: () => false,
}));

function resetStores() {
  useQuickCaptureStore.setState({ activeOverlay: null });
  useSearchStore.setState({ isOpen: false, query: "" });
}

afterEach(() => {
  cleanup();
  resetStores();
  vi.clearAllMocks();
});

describe("CommandPalette", () => {
  it("opens from Cmd+K without opening Search directly", () => {
    render(<CommandPalette />);

    fireEvent.keyDown(window, { key: "k", metaKey: true });

    expect(useQuickCaptureStore.getState().activeOverlay).toBe("palette");
    expect(useSearchStore.getState().isOpen).toBe(false);
    expect(screen.getByRole("dialog", { name: "Command palette" })).toBeInTheDocument();
  });

  it("opens from Ctrl+K", () => {
    render(<CommandPalette />);

    fireEvent.keyDown(window, { key: "k", ctrlKey: true });

    expect(useQuickCaptureStore.getState().activeOverlay).toBe("palette");
  });

  it("switches to Scratch when key 1 is pressed while open", () => {
    useQuickCaptureStore.setState({ activeOverlay: "palette" });
    render(<CommandPalette />);

    fireEvent.keyDown(window, { key: "1" });

    expect(useQuickCaptureStore.getState().activeOverlay).toBe("scratch");
    expect(useSearchStore.getState().isOpen).toBe(false);
  });

  it("closes the palette before opening Search when key 2 is pressed", () => {
    useQuickCaptureStore.setState({ activeOverlay: "palette" });
    render(<CommandPalette />);

    fireEvent.keyDown(window, { key: "2" });

    expect(useQuickCaptureStore.getState().activeOverlay).toBe(null);
    expect(useSearchStore.getState().isOpen).toBe(true);
  });

  it("closes an already-open Search overlay before opening the palette", () => {
    useSearchStore.setState({ isOpen: true, query: "open" });
    render(<CommandPalette />);

    fireEvent.keyDown(window, { key: "k", metaKey: true });

    expect(useQuickCaptureStore.getState().activeOverlay).toBe("palette");
    expect(useSearchStore.getState().isOpen).toBe(false);
  });

  it("keeps Palette and Search from being open at the same time", () => {
    render(<CommandPalette />);

    fireEvent.keyDown(window, { key: "k", metaKey: true });
    expect(useQuickCaptureStore.getState().activeOverlay).toBe("palette");
    expect(useSearchStore.getState().isOpen).toBe(false);

    fireEvent.keyDown(window, { key: "2" });
    expect(useQuickCaptureStore.getState().activeOverlay).toBe(null);
    expect(useSearchStore.getState().isOpen).toBe(true);

    fireEvent.keyDown(window, { key: "k", metaKey: true });
    expect(useQuickCaptureStore.getState().activeOverlay).toBe("palette");
    expect(useSearchStore.getState().isOpen).toBe(false);
  });

  it("closes an open menu first, alone, and gives the focus back to what opened it", async () => {
    const heard = vi.fn();
    document.addEventListener("keydown", heard);
    const row = vi.fn();
    render(
      <>
        <ContextMenu>
          <ContextMenuTrigger data-testid="card" tabIndex={0}><div>card</div></ContextMenuTrigger>
          <ContextMenuContent onCloseAutoFocus={() => screen.getByTestId("card").focus()}>
            <ContextMenuItem onSelect={row}>Open</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
        <CommandPalette />
      </>,
    );
    fireEvent.contextMenu(screen.getByTestId("card"));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    fireEvent.keyDown(screen.getByRole("menu"), { key: "k", metaKey: true });

    const palette = await screen.findByRole("dialog", { name: "Command palette" });
    expect(screen.queryByText("Open")).not.toBeInTheDocument();
    await act(() => new Promise((resolve) => setTimeout(resolve, 20)));
    expect(palette).toContainElement(document.activeElement as HTMLElement);
    expect(row).not.toHaveBeenCalled();
    // Nothing else, such as the window whose menu it was, hears the `Esc` that closed it.
    expect(heard.mock.calls.filter(([event]) => event.key === "Escape")).toEqual([]);

    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByTestId("card")).toHaveFocus();
    document.removeEventListener("keydown", heard);
  });

  it("remembers what had the focus through a held or repeated Cmd+K", () => {
    render(
      <>
        <button type="button">card</button>
        <CommandPalette />
      </>,
    );
    screen.getByRole("button", { name: "card" }).focus();
    fireEvent.keyDown(window, { key: "k", metaKey: true });
    fireEvent.keyDown(window, { key: "k", metaKey: true, repeat: true });
    fireEvent.keyDown(window, { key: "k", metaKey: true });
    expect(screen.getByRole("textbox")).toHaveFocus();
    fireEvent.keyDown(window, { key: "Escape" });
    expect(screen.getByRole("button", { name: "card" })).toHaveFocus();
  });

  it("stays closed when the menu under it does not close", async () => {
    const keep = (event: KeyboardEvent) => event.key === "Escape" && event.preventDefault();
    document.addEventListener("keydown", keep, true);
    render(
      <>
        <ContextMenu>
          <ContextMenuTrigger data-testid="card"><div>card</div></ContextMenuTrigger>
          <ContextMenuContent>
            <ContextMenuItem>Open</ContextMenuItem>
          </ContextMenuContent>
        </ContextMenu>
        <CommandPalette />
      </>,
    );
    fireEvent.contextMenu(screen.getByTestId("card"));
    fireEvent.keyDown(window, { key: "k", metaKey: true });
    await act(() => new Promise((resolve) => setTimeout(resolve, 100)));
    expect(screen.getByRole("menu")).toBeInTheDocument();
    expect(useQuickCaptureStore.getState().activeOverlay).toBeNull();
    document.removeEventListener("keydown", keep, true);
  });

  it("is no open layer while it only fades out", () => {
    useQuickCaptureStore.setState({ activeOverlay: "palette" });
    const { rerender } = render(<CommandPalette />);
    expect(isDialogLayerOpen()).toBe(true);
    // AnimatePresence would keep drawing it; here the store alone says closed.
    presence.isPresent = false;
    rerender(<CommandPalette key="again" />);
    const layer = screen.getByRole("dialog").closest("[data-state]")!.cloneNode(true);
    act(() => useQuickCaptureStore.setState({ activeOverlay: null }));
    document.body.append(layer);
    expect(isDialogLayerOpen()).toBe(false);
    (layer as Element).setAttribute("data-state", "open");
    expect(isDialogLayerOpen()).toBe(true);
    (layer as Element).remove();
    presence.isPresent = true;
  });

  it("does not open while a card is dragged", () => {
    useToastAnchorStore.setState({ dragActive: true });
    render(<CommandPalette />);
    fireEvent.keyDown(window, { key: "k", metaKey: true });
    expect(useQuickCaptureStore.getState().activeOverlay).toBeNull();
    useToastAnchorStore.setState({ dragActive: false });
  });

  it("does not filter command rows when typing in the input", () => {
    useQuickCaptureStore.setState({ activeOverlay: "palette" });
    render(<CommandPalette />);

    fireEvent.change(screen.getByRole("textbox"), { target: { value: "foo" } });

    expect(screen.getByRole("menuitem", { name: /Open Scratch Capture/ })).toBeInTheDocument();
    expect(screen.getByRole("menuitem", { name: /Search/ })).toBeInTheDocument();
  });
});
