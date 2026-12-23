import { WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import type { ComponentProps, ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { createToastRows } from "@/lib/copy/feedback";
import { ENTER_SEQUENCE, pressEnter } from "@/lib/locale/ime-test-utils";
import { ScratchModal } from "./scratch-modal";

const pushMock = vi.hoisted(() => vi.fn());
const showToastIn = vi.hoisted(() => vi.fn());
const presence = vi.hoisted(() => ({ isPresent: true }));

type MotionDivProps = ComponentProps<"div"> & {
  animate?: unknown;
  exit?: unknown;
  initial?: unknown;
  transition?: unknown;
};

vi.mock("next/navigation", () => ({
  useRouter: () => ({ push: pushMock }),
}));

vi.mock("@/lib/feedback/toast", async (original) => ({ ...(await original<object>()), showToastIn }));

vi.mock("motion/react", () => ({
  useIsPresent: () => presence.isPresent,
  AnimatePresence: ({ children }: { children: ReactNode }) => <>{children}</>,
  motion: {
    div: ({ animate, exit, initial, transition, ...props }: MotionDivProps) => (
      <div
        data-motion-animate={String(animate)}
        data-motion-exit={String(exit)}
        data-motion-initial={String(initial)}
        data-motion-transition={transition ? "present" : "absent"}
        {...props}
      />
    ),
  },
  useReducedMotion: () => false,
}));

afterEach(() => {
  cleanup();
  presence.isPresent = true;
  vi.clearAllMocks();
  vi.useRealTimers();
});

describe("ScratchModal", () => {
  describe("auto-close with the pointer", () => {
    async function captureWith(pointer: "over" | "outside" | "touch") {
      vi.useFakeTimers();
      const onClose = vi.fn();
      render(
        <ScratchModal inboxNodeId="inbox-1" onClose={onClose} onSubmit={vi.fn().mockResolvedValue(undefined)} open={true} />,
      );
      const panel = screen.getByRole("dialog", { name: "Scratch capture" });
      if (pointer === "over") fireEvent.pointerEnter(panel, { pointerType: "mouse" });
      if (pointer === "touch") fireEvent.pointerEnter(panel, { pointerType: "touch" });
      fireEvent.change(screen.getByRole("textbox", { name: "Scratch title" }), { target: { value: "Idea" } });
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Capture scratch" }));
      });
      expect(screen.getByText("Idea captured!")).toBeInTheDocument();
      return { onClose, panel };
    }

    it("stays open while the pointer was already over the panel at success, then closes after it leaves", async () => {
      const { onClose, panel } = await captureWith("over");
      act(() => {
        vi.advanceTimersByTime(10_000);
      });
      expect(onClose).not.toHaveBeenCalled();
      fireEvent.pointerLeave(panel, { pointerType: "mouse" });
      act(() => {
        vi.advanceTimersByTime(2999);
      });
      expect(onClose).not.toHaveBeenCalled();
      act(() => {
        vi.advanceTimersByTime(1);
      });
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("closes after the usual delay when the pointer is outside the panel", async () => {
      const { onClose } = await captureWith("outside");
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(onClose).toHaveBeenCalledTimes(1);
    });

    it("closes after the usual delay when the entry was a touch tap", async () => {
      const { onClose } = await captureWith("touch");
      act(() => {
        vi.advanceTimersByTime(3000);
      });
      expect(onClose).toHaveBeenCalledTimes(1);
    });
  });

  it("submits a trimmed title, shows confirmation, and auto-closes", async () => {
    vi.useFakeTimers();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <ScratchModal
        inboxNodeId="inbox-1"
        onClose={onClose}
        onSubmit={onSubmit}
        open={true}
      />,
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Scratch title" }), {
      target: { value: "  Ship the idea  " },
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Capture scratch" }));
    });

    expect(onSubmit).toHaveBeenCalledWith("Ship the idea");
    expect(screen.getByText("Idea captured!")).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("captures another idea without closing from the previous success timer", async () => {
    vi.useFakeTimers();
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <ScratchModal
        inboxNodeId="inbox-1"
        onClose={onClose}
        onSubmit={onSubmit}
        open={true}
      />,
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Scratch title" }), {
      target: { value: "First" },
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Capture scratch" }));
    });

    expect(screen.getByText("Idea captured!")).toBeInTheDocument();
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Capture another" }));
    });

    const input = screen.getByRole("textbox", { name: "Scratch title" });
    expect(input).toHaveValue("");
    expect(input).toHaveFocus();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(onClose).not.toHaveBeenCalled();
  });

  it("opens Inbox and closes from confirmation", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <ScratchModal
        inboxNodeId="inbox-1"
        onClose={onClose}
        onSubmit={onSubmit}
        open={true}
      />,
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Scratch title" }), {
      target: { value: "First" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Capture scratch" }));

    expect(await screen.findByText("Idea captured!")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Open Inbox" }));

    expect(pushMock).toHaveBeenCalledWith("/grid/inbox-1");
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("focuses Open Inbox button when success state appears with a known inbox", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <ScratchModal
        inboxNodeId="inbox-1"
        onClose={vi.fn()}
        onSubmit={onSubmit}
        open={true}
      />,
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Scratch title" }), {
      target: { value: "Focus test" },
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Capture scratch" }));
    });

    expect(screen.getByText("Idea captured!")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Open Inbox" })).toHaveFocus();
  });

  it("focuses Capture another button when success state appears without a known inbox", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <ScratchModal
        inboxNodeId={undefined}
        onClose={vi.fn()}
        onSubmit={onSubmit}
        open={true}
      />,
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Scratch title" }), {
      target: { value: "Focus test" },
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Capture scratch" }));
    });

    expect(screen.getByText("Idea captured!")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Capture another" })).toHaveFocus();
  });

  it("dismisses on Escape without submitting", () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onClose = vi.fn();

    render(
      <ScratchModal
        inboxNodeId="inbox-1"
        onClose={onClose}
        onSubmit={onSubmit}
        open={true}
      />,
    );

    fireEvent.change(screen.getByRole("textbox", { name: "Scratch title" }), {
      target: { value: "Do not save" },
    });
    // One that a layer over it took is not its own.
    const take = (event: Event) => event.preventDefault();
    window.addEventListener("keydown", take, true);
    fireEvent.keyDown(document, { key: "Escape" });
    window.removeEventListener("keydown", take, true);
    expect(onClose).not.toHaveBeenCalled();
    // Taken, so a task window under it stays.
    expect(fireEvent.keyDown(document, { key: "Escape" })).toBe(false);

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("reports the last successfully captured ID once when auto-close fires", async () => {
    vi.useFakeTimers();
    const onSubmit = vi.fn().mockResolvedValueOnce("s-1").mockResolvedValueOnce("s-2");
    const onClose = vi.fn();
    const onCaptured = vi.fn();

    const view = render(
      <ScratchModal inboxNodeId="inbox-1" onCaptured={onCaptured} onClose={onClose} onSubmit={onSubmit} open={true} />,
    );

    for (const title of ["First", "Second"]) {
      fireEvent.change(screen.getByRole("textbox", { name: "Scratch title" }), {
        target: { value: title },
      });
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Capture scratch" }));
      });
      if (title === "First") {
        await act(async () => {
          fireEvent.click(screen.getByRole("button", { name: "Capture another" }));
        });
      }
    }
    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onClose).toHaveBeenCalledWith();
    expect(onCaptured).toHaveBeenCalledTimes(1);
    expect(onCaptured).toHaveBeenCalledWith("s-2");

    view.rerender(
      <ScratchModal inboxNodeId="inbox-1" onCaptured={onCaptured} onClose={onClose} onSubmit={onSubmit} open={false} />,
    );
    expect(onCaptured).toHaveBeenCalledTimes(1);
  });

  it("reports the captured ID once on Escape and on Open Inbox", async () => {
    for (const close of ["escape", "open-inbox"]) {
      const onSubmit = vi.fn().mockResolvedValue("s-9");
      const onCaptured = vi.fn();
      const onClose = vi.fn();
      const view = render(
        <ScratchModal inboxNodeId="inbox-1" onCaptured={onCaptured} onClose={onClose} onSubmit={onSubmit} open={true} />,
      );
      fireEvent.change(screen.getByRole("textbox", { name: "Scratch title" }), {
        target: { value: "First" },
      });
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Capture scratch" }));
      });
      if (close === "escape") fireEvent.keyDown(document, { key: "Escape" });
      else fireEvent.click(screen.getByRole("button", { name: "Open Inbox" }));
      expect(onCaptured).toHaveBeenCalledTimes(1);
      expect(onCaptured).toHaveBeenCalledWith("s-9");
      expect(onClose).toHaveBeenCalledTimes(1);
      view.unmount();
      expect(onCaptured).toHaveBeenCalledTimes(1);
    }
  });

  it("reports the captured ID once when another overlay replaces the surface, without closing", async () => {
    const onSubmit = vi.fn().mockResolvedValue("s-5");
    const onCaptured = vi.fn();
    const onClose = vi.fn();
    const view = render(
      <ScratchModal inboxNodeId="inbox-1" onCaptured={onCaptured} onClose={onClose} onSubmit={onSubmit} open={true} />,
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Scratch title" }), {
      target: { value: "First" },
    });
    await act(async () => {
      fireEvent.click(screen.getByRole("button", { name: "Capture scratch" }));
    });

    view.rerender(
      <ScratchModal inboxNodeId="inbox-1" onCaptured={onCaptured} onClose={onClose} onSubmit={onSubmit} open={false} />,
    );

    expect(onCaptured).toHaveBeenCalledTimes(1);
    expect(onCaptured).toHaveBeenCalledWith("s-5");
    expect(onClose).not.toHaveBeenCalled();
  });

  it("reports nothing when closed without a successful capture", () => {
    const onCaptured = vi.fn();
    const onClose = vi.fn();
    render(
      <ScratchModal
        inboxNodeId="inbox-1"
        onCaptured={onCaptured}
        onClose={onClose}
        onSubmit={vi.fn().mockRejectedValue(new Error("x"))}
        open={true}
      />,
    );
    fireEvent.keyDown(document, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
    expect(onCaptured).not.toHaveBeenCalled();
  });

  describe("a capture the server refuses", () => {
    async function submitRefused(error: unknown) {
      const onSubmit = vi.fn().mockRejectedValue(error);
      render(<ScratchModal inboxNodeId="inbox-1" onClose={vi.fn()} onSubmit={onSubmit} open={true} />);
      fireEvent.change(screen.getByRole("textbox", { name: "Scratch title" }), { target: { value: "Idea" } });
      await act(async () => {
        fireEvent.click(screen.getByRole("button", { name: "Capture scratch" }));
      });
    }

    it("shows the account-limit line inline and keeps the typed title", async () => {
      await submitRefused(
        new WriteRejectedError("account_limit", { code: "account_limit", table: "bits", limit: 500 }),
      );
      expect(screen.getByRole("alert")).toHaveTextContent("This account has reached its limit of 500 Bits.");
      expect(screen.getByRole("textbox", { name: "Scratch title" })).toHaveValue("Idea");
    });

    it("shows the try-again line for any other refusal and clears it when the title changes", async () => {
      await submitRefused(new WriteRejectedError("rejected", { code: "rejected" }));
      expect(screen.getByRole("alert")).toHaveTextContent("Couldn't create “Idea”. Try again.");

      fireEvent.change(screen.getByRole("textbox", { name: "Scratch title" }), { target: { value: "Idea 2" } });
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("confirms the capture when an unknown outcome was kept", async () => {
      await submitRefused(new WriteOutcomeUnknownError(true));
      expect(screen.getByText("Idea captured!")).toBeInTheDocument();
      expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    describe("after the window was closed", () => {
      async function refusedLate(error: unknown, leave: (rerender: ReturnType<typeof render>["rerender"]) => void) {
        let refuse!: (error: unknown) => void;
        const onSubmit = vi.fn(() => new Promise<string>((_resolve, reject) => (refuse = reject)));
        const { rerender } = render(<ScratchModal onClose={vi.fn()} onSubmit={onSubmit} open={true} />);
        fireEvent.change(screen.getByRole("textbox", { name: "Scratch title" }), { target: { value: " Idea " } });
        await act(async () => void fireEvent.click(screen.getByRole("button", { name: "Capture scratch" })));
        leave(rerender);
        await act(async () => refuse(error));
      }
      const gone = (rerender: ReturnType<typeof render>["rerender"]) =>
        rerender(<ScratchModal onClose={vi.fn()} onSubmit={vi.fn()} open={false} />);
      const closing = (rerender: ReturnType<typeof render>["rerender"]) => {
        presence.isPresent = false;
        rerender(<ScratchModal onClose={vi.fn()} onSubmit={vi.fn()} open={true} />);
      };

      it.each([["gone", gone], ["closing", closing]])("tells the refusal in a toast (%s)", async (_state, leave) => {
        await refusedLate(new WriteRejectedError("rejected", { code: "rejected" }), leave);
        expect(showToastIn.mock.calls.map(([language, row, title]) => [language, row.key, title])).toEqual([["ko", createToastRows("ko").failed.key, "Idea"]]);
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
      });

      it("shows the line, not a toast, in a window opened again while it was closing", async () => {
        await refusedLate(new WriteRejectedError("rejected", { code: "rejected" }), (rerender) => {
          closing(rerender);
          presence.isPresent = true;
          rerender(<ScratchModal onClose={vi.fn()} onSubmit={vi.fn()} open={true} />);
        });
        expect(showToastIn).not.toHaveBeenCalled();
        expect(screen.getByRole("alert")).toBeInTheDocument();
      });

      it("does not take the focus while it is closing", async () => {
        const elsewhere = document.body.appendChild(document.createElement("input"));
        await refusedLate(new WriteRejectedError("rejected", { code: "rejected" }), (rerender) => {
          closing(rerender);
          elsewhere.focus();
        });
        expect(elsewhere).toHaveFocus();
        elsewhere.remove();
      });

      it("tells nothing about a capture that was kept", async () => {
        await refusedLate(new WriteOutcomeUnknownError(true), gone);
        expect(showToastIn).not.toHaveBeenCalled();
      });

      it("shows the line, not a toast, while the window is open", async () => {
        await refusedLate(new WriteRejectedError("rejected", { code: "rejected" }), () => undefined);
        expect(showToastIn).not.toHaveBeenCalled();
        expect(screen.getByRole("alert")).toBeInTheDocument();
      });
    });
  });
});

it("leaves an `Esc` pressed while it fades out to what is under it", () => {
  const onClose = vi.fn();
  presence.isPresent = false;
  render(<ScratchModal inboxNodeId="inbox-1" onClose={onClose} onSubmit={vi.fn()} open={true} />);
  expect(fireEvent.keyDown(document, { key: "Escape" })).toBe(true);
  presence.isPresent = true;
  expect(onClose).not.toHaveBeenCalled();
});

describe("ScratchModal composition guard", () => {
  it("Scratch title: Enter during IME composition does nothing; the Enter after composition acts once", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<ScratchModal inboxNodeId="inbox-1" onClose={vi.fn()} onSubmit={onSubmit} open={true} />);
    const field = screen.getByRole("textbox", { name: "Scratch title" });
    fireEvent.change(field, { target: { value: "Idea" } });

    for (const kind of ENTER_SEQUENCE) {
      await act(async () => {
        pressEnter(field, kind);
        for (let i = 0; i < 10; i++) await Promise.resolve();
      });
      expect(onSubmit).toHaveBeenCalledTimes(kind === "plain" ? 1 : 0);
    }
  });

  it("does not capture again on an Enter that is still held", () => {
    render(<ScratchModal inboxNodeId="inbox-1" onClose={vi.fn()} onSubmit={vi.fn()} open={true} />);
    const field = screen.getByRole("textbox", { name: "Scratch title" });
    // `false`: the browser's own submit is cancelled.
    expect(fireEvent.keyDown(field, { key: "Enter" })).toBe(true);
    expect(fireEvent.keyDown(field, { key: "Enter", repeat: true })).toBe(false);
    fireEvent.keyUp(field, { key: "Enter" });
  });

  it("does not press Open Inbox with the Enter that captured, still held", async () => {
    render(<ScratchModal inboxNodeId="inbox-1" onClose={vi.fn()} onSubmit={vi.fn(async () => "s-1")} open={true} />);
    const field = screen.getByRole("textbox", { name: "Scratch title" });
    fireEvent.change(field, { target: { value: "Idea" } });
    fireEvent.keyDown(field, { key: "Enter" });
    fireEvent.submit(field.closest("form")!);
    const open = await screen.findByRole("button", { name: "Open Inbox" });
    // `false`: the browser does not press the button.
    expect(fireEvent.keyDown(open, { key: "Enter", repeat: true })).toBe(false);
    fireEvent.keyUp(open, { key: "Enter" });
    expect(fireEvent.keyDown(open, { key: "Enter" })).toBe(true);
    fireEvent.keyUp(open, { key: "Enter" });
  });
});
