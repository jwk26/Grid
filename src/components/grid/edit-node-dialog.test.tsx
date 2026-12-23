import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentPropsWithoutRef, PropsWithChildren } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { toastCopy } from "@/lib/copy/feedback";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { ENTER_SEQUENCE, pressEnter } from "@/lib/locale/ime-test-utils";
import type { Node } from "@/types";

type DivProps = PropsWithChildren<ComponentPropsWithoutRef<"div">>;

function MockDialog({
  children,
  open,
}: PropsWithChildren<{ open: boolean }>) {
  return open ? <div>{children}</div> : null;
}

function MockDiv({ children, ...props }: DivProps) {
  return <div {...props}>{children}</div>;
}

vi.mock("@/components/ui/dialog", () => ({
  Dialog: MockDialog,
  DialogContent: MockDiv,
  DialogDescription: MockDiv,
  DialogFooter: MockDiv,
  DialogHeader: MockDiv,
  DialogTitle: MockDiv,
}));

vi.mock("@/components/shared/date-first-deadline-picker", () => ({
  DateFirstDeadlinePicker: () => <div data-testid="deadline-picker" />,
}));

const updateNodeMock = vi.hoisted(() => vi.fn());
const showToastMock = vi.hoisted(() => vi.fn());
vi.mock("@/lib/feedback/toast", () => ({ showToast: showToastMock }));

vi.mock("@/hooks/use-node-actions", () => ({
  useNodeActions: () => ({
    updateNode: updateNodeMock,
  }),
}));

const { EditNodeDialog } = await import("@/components/grid/edit-node-dialog");

function expectFitLayout() {
  const region = document.querySelector<HTMLElement>('[data-dialog-region="fields"]');
  expect(region).not.toBeNull();
  const form = region!.closest("form");
  expect(form).not.toBeNull();
  const content = form!.parentElement!;

  expect(content).toHaveClass("max-h-[calc(100dvh-2rem)]", "overflow-hidden", "flex", "flex-col");
  expect(form).toHaveClass("min-h-0");
  expect(region).toHaveClass(
    "min-h-0",
    "overflow-y-auto",
    "[scrollbar-width:none]",
    "[&::-webkit-scrollbar]:hidden",
  );

  const title = screen.getByText("Edit Node", { selector: "div" });
  expect(content).toContainElement(title);
  expect(region).not.toContainElement(title);
  const alert = screen.getByRole("alert");
  const cancel = screen.getByRole("button", { name: "Cancel" });
  expect(region).not.toContainElement(alert);
  expect(region).not.toContainElement(cancel);
  // Region, then the error line, then the footer, all inside the form.
  expect(form).toContainElement(alert);
  expect(form).toContainElement(cancel);
  expect(region!.compareDocumentPosition(alert) & document.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(alert.compareDocumentPosition(cancel) & document.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  expect(region).toContainElement(screen.getByLabelText("Title"));
  expect(region).toContainElement(screen.getByRole("radiogroup"));
  return region!;
}

function createNode(overrides: Partial<Node> = {}): Node {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    title: overrides.title ?? "Node",
    color: overrides.color ?? "hsl(221, 83%, 53%)",
    icon: overrides.icon ?? "Folder",
    deadline: overrides.deadline ?? new Date(2026, 3, 22, 9, 0).getTime(),
    deadlineAllDay: overrides.deadlineAllDay ?? false,
    mtime: overrides.mtime ?? 1,
    createdAt: overrides.createdAt ?? 1,
    parentId: overrides.parentId ?? null,
    level: overrides.level ?? 0,
    x: overrides.x ?? 0,
    y: overrides.y ?? 0,
    deletedAt: overrides.deletedAt ?? null,
    archivedAt: overrides.archivedAt ?? null,
    systemRole: overrides.systemRole ?? null,
    hiddenFromGrid: overrides.hiddenFromGrid ?? false,
    version: overrides.version ?? 1,
    pastDeadlineDismissed: overrides.pastDeadlineDismissed ?? false,
    favoriteOrder: null,
  };
}

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("EditNodeDialog", () => {
  it("keeps the title, the error line and the buttons outside the scrolling fields (R24)", () => {
    render(
      <EditNodeDialog
        level={1}
        node={createNode({ level: 1 })}
        onOpenChange={vi.fn()}
        open={true}
      />,
    );

    const region = expectFitLayout();
    const submit = screen.getByRole("button", { name: "Save" });
    expect(region).not.toContainElement(submit);
    expect(submit).toHaveAttribute("type", "submit");
    expect(submit.closest("form")).not.toBeNull();
    expect(region).toContainElement(screen.getByTestId("deadline-picker"));
    // The dialog part is mocked here: the caller asks for the create kind (Task 281).
    expect(document.querySelector("[kind=create]")).not.toBeNull();
  });

  it("omits the deadline section for level-0 nodes", () => {
    render(
      <EditNodeDialog
        level={0}
        node={createNode({ level: 0 })}
        onOpenChange={vi.fn()}
        open={true}
      />,
    );

    expect(screen.queryByText("Deadline")).not.toBeInTheDocument();
    expect(screen.queryByTestId("deadline-picker")).not.toBeInTheDocument();
  });

  it("shows the deadline section for nested nodes", () => {
    render(
      <EditNodeDialog
        level={1}
        node={createNode({ level: 1 })}
        onOpenChange={vi.fn()}
        open={true}
      />,
    );

    expect(screen.getByText("Deadline")).toBeInTheDocument();
    expect(screen.getByTestId("deadline-picker")).toBeInTheDocument();
  });

  describe("a save the server refuses", () => {
    function save(onOpenChange = vi.fn()) {
      render(
        <EditNodeDialog
          level={1}
          node={createNode({ level: 1, title: "Saved title" })}
          onOpenChange={onOpenChange}
          open={true}
        />,
      );
      fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Typed title" } });
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
      return onOpenChange;
    }

    it("saves without the store's toast and closes on success", async () => {
      updateNodeMock.mockResolvedValue(undefined);
      const onOpenChange = save();
      await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
      expect(updateNodeMock.mock.calls[0][2]).toEqual({ report: false });
    });

    it("leaves the next Node's dialog alone when an earlier save is answered late", async () => {
      let answer!: () => void;
      updateNodeMock.mockReturnValueOnce(new Promise<void>((resolve) => (answer = resolve)));
      const onOpenChange = vi.fn();
      const dialog = (id: string, open: boolean) => (
        <EditNodeDialog level={1} node={createNode({ id, level: 1, title: id })} onOpenChange={onOpenChange} open={open} />
      );
      const { rerender } = render(dialog("A", true));
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
      rerender(dialog("A", false));
      rerender(dialog("B", true));
      fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Typed for B" } });
      expect(screen.getByRole("button", { name: "Save" })).toBeEnabled();

      await act(async () => answer());
      expect(onOpenChange).not.toHaveBeenCalled();
      expect(screen.getByLabelText("Title")).toHaveValue("Typed for B");
    });

    it.each([
      ["a refusal", "closed", new WriteRejectedError("rejected", { code: "rejected" }), 1],
      ["a refusal", "left with its page", new WriteRejectedError("rejected", { code: "rejected" }), 1],
      ["an outcome nobody knows", "closed", new WriteOutcomeUnknownError(null), 0],
    ])("tells %s of a save whose dialog was %s by a toast, or not at all", async (_, end, error, toasts) => {
      let refuse!: (error: Error) => void;
      updateNodeMock.mockReturnValueOnce(new Promise<void>((_resolve, reject) => (refuse = reject)));
      const dialog = (open: boolean) => <EditNodeDialog level={0} node={createNode({ title: "A" })} onOpenChange={vi.fn()} open={open} />;
      const { rerender, unmount } = render(dialog(true));
      fireEvent.click(screen.getByRole("button", { name: "Save" }));
      if (end === "closed") rerender(dialog(false));
      else unmount();
      showToastMock.mockClear();
      await act(async () => refuse(error));
      expect(showToastMock).toHaveBeenCalledTimes(toasts);
      if (toasts) expect(showToastMock).toHaveBeenCalledWith(toastCopy.rolledBackEdit, "A");
    });

    it("shows the saved title inline and keeps the typed values", async () => {
      updateNodeMock.mockRejectedValue(new WriteRejectedError("rejected", { code: "rejected" }));
      const onOpenChange = save();
      // The line is there from the start, empty.
      await waitFor(() =>
        expect(screen.getByRole("alert")).toHaveTextContent("Couldn't save the changes to “Saved title”. Try again."),
      );
      expect(screen.getByLabelText("Title")).toHaveValue("Typed title");
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("shows the line when the unknown outcome was rolled back", async () => {
      updateNodeMock.mockRejectedValue(new WriteOutcomeUnknownError(false));
      save();
      await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Try again."));
    });

    it("stays open with the typed values and no line when the write was stopped offline", async () => {
      updateNodeMock.mockRejectedValue(new WriteOfflineError());
      const onOpenChange = save();
      await waitFor(() => expect(updateNodeMock).toHaveBeenCalled());
      await waitFor(() => expect(screen.getByRole("button", { name: "Save" })).toBeEnabled());
      expect(screen.getByRole("alert")).toHaveTextContent("");
      expect(screen.getByLabelText("Title")).toHaveValue("Typed title");
      expect(onOpenChange).not.toHaveBeenCalled();
    });

    it("closes when the unknown outcome was kept", async () => {
      updateNodeMock.mockRejectedValue(new WriteOutcomeUnknownError(true));
      const onOpenChange = save();
      await waitFor(() => expect(onOpenChange).toHaveBeenCalledWith(false));
      expect(screen.getByRole("alert")).toHaveTextContent("");
    });
  });
});

describe("EditNodeDialog composition guard", () => {
  it("Title: Enter during IME composition does nothing; the Enter after composition acts once", async () => {
    updateNodeMock.mockResolvedValue(undefined);
    render(<EditNodeDialog level={1} node={createNode({ level: 1, title: "Saved title" })} onOpenChange={vi.fn()} open={true} />);
    const field = screen.getByLabelText("Title");
    fireEvent.change(field, { target: { value: "Typed title" } });

    for (const kind of ENTER_SEQUENCE) {
      await act(async () => {
        pressEnter(field, kind);
        for (let i = 0; i < 10; i++) await Promise.resolve();
      });
      expect(updateNodeMock).toHaveBeenCalledTimes(kind === "plain" ? 1 : 0);
    }
  });

  it("does not save again on an Enter that is still held", () => {
    render(<EditNodeDialog level={1} node={createNode({ level: 1, title: "Saved title" })} onOpenChange={vi.fn()} open={true} />);
    // `false`: the browser's own submit is cancelled.
    expect(fireEvent.keyDown(screen.getByLabelText("Title"), { key: "Enter" })).toBe(true);
    expect(fireEvent.keyDown(screen.getByLabelText("Title"), { key: "Enter", repeat: true })).toBe(false);
  });
});
