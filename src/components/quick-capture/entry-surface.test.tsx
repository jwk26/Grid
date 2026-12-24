import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentProps, ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EntrySurface } from "./entry-surface";

type MotionDivProps = ComponentProps<"div"> & {
  animate?: unknown;
  exit?: unknown;
  initial?: unknown;
  variants?: unknown;
};

vi.mock("motion/react", () => ({
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
  motion: {
    div: ({ animate, exit, initial, variants, ...props }: MotionDivProps) => (
      <div
        data-motion-animate={String(animate)}
        data-motion-exit={String(exit)}
        data-motion-initial={String(initial)}
        data-motion-variants={variants ? "present" : "absent"}
        {...props}
      />
    ),
  },
  useReducedMotion: () => false,
}));

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("EntrySurface", () => {
  it("renders scratch, create actions, and a non-interactive launcher hint", () => {
    render(
      <EntrySurface
        canCreateNode={true}
        onClose={vi.fn()}
        onCreateBit={vi.fn()}
        onCreateNode={vi.fn()}
        onScratch={vi.fn()}
        open={true}
      />,
    );

    expect(screen.getByRole("button", { name: "New Scratch" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New Node" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New Bit" })).toBeInTheDocument();
    expect(screen.getByText("Launcher").closest("div")).toHaveAttribute(
      "aria-hidden",
      "true",
    );
    expect(screen.getByText("⌘K")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: /launcher/i })).not.toBeInTheDocument();
  });

  it("omits the node row when node creation is unavailable", () => {
    render(
      <EntrySurface
        canCreateNode={false}
        onClose={vi.fn()}
        onCreateBit={vi.fn()}
        onCreateNode={vi.fn()}
        onScratch={vi.fn()}
        open={true}
      />,
    );

    expect(screen.queryByRole("button", { name: "New Node" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "New Bit" })).toBeInTheDocument();
  });

  it("closes on Escape and outside mouse down", () => {
    const onClose = vi.fn();

    render(
      <div>
        <EntrySurface
          canCreateNode={true}
          onClose={onClose}
          onCreateBit={vi.fn()}
          onCreateNode={vi.fn()}
          onScratch={vi.fn()}
          open={true}
        />
        <button type="button">Outside</button>
      </div>,
    );

    // One that a layer over it took is not its own.
    const take = (event: Event) => event.preventDefault();
    window.addEventListener("keydown", take, true);
    fireEvent.keyDown(document, { key: "Escape" });
    window.removeEventListener("keydown", take, true);
    expect(onClose).not.toHaveBeenCalled();
    // Taken, so a task window under it stays.
    expect(fireEvent.keyDown(document, { key: "Escape" })).toBe(false);
    fireEvent.mouseDown(screen.getByRole("button", { name: "Outside" }));
    fireEvent.mouseDown(screen.getByRole("button", { name: "New Bit" }));

    expect(onClose).toHaveBeenCalledTimes(2);
  });

  it("gives the focus back to the + when it closes without a choice, unless a press took it elsewhere", async () => {
    const props = { canCreateNode: true, onClose: vi.fn(), onCreateBit: vi.fn(), onCreateNode: vi.fn(), onScratch: vi.fn(), open: true };
    render(
      <>
        <button data-app-role="add-button" type="button">Add item</button>
        <button type="button">Outside</button>
        <EntrySurface {...props} />
      </>,
    );
    const add = screen.getByRole("button", { name: "Add item" });
    screen.getByRole("button", { name: "New Bit" }).focus();
    fireEvent.keyDown(document, { key: "Escape" });
    await waitFor(() => expect(add).toHaveFocus());

    fireEvent.mouseDown(screen.getByRole("button", { name: "Outside" }));
    screen.getByRole("button", { name: "Outside" }).focus();
    await new Promise((done) => setTimeout(done, 5));
    expect(screen.getByRole("button", { name: "Outside" })).toHaveFocus();

    // Its own button closes it by its click.
    props.onClose.mockClear();
    fireEvent.mouseDown(add);
    expect(props.onClose).not.toHaveBeenCalled();
  });

  it("stays open on a press in the toast stack above it", () => {
    const onClose = vi.fn();
    render(
      <>
        <EntrySurface
          canCreateNode={true}
          onClose={onClose}
          onCreateBit={vi.fn()}
          onCreateNode={vi.fn()}
          onScratch={vi.fn()}
          open={true}
        />
        <ol data-sonner-toaster="">
          <li>
            <button type="button">Undo</button>
          </li>
        </ol>
      </>,
    );
    fireEvent.mouseDown(screen.getByRole("button", { name: "Undo" }));
    expect(onClose).not.toHaveBeenCalled();
  });
});
