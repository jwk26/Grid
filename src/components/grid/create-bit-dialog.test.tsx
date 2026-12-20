import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentPropsWithoutRef, PropsWithChildren } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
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

const calendarData = vi.hoisted(() => ({
  nodes: [] as Node[],
}));

function parentNode(id: string, title: string, overrides: Partial<Node> = {}): Node {
  return { ...baseEntities.node, id, title, ...overrides };
}

vi.mock("@/hooks/use-calendar-data", () => ({
  useCalendarData: () => ({ nodes: calendarData.nodes }),
}));

const capturedSelectorProps = vi.hoisted(() => ({
  onChange: undefined as ((id: string) => void) | undefined,
}));

vi.mock("@/components/calendar/parent-node-selector", () => ({
  ParentNodeSelector: (props: {
    onChange: (id: string) => void;
    value: string | null;
    defaultParentId?: string | null;
  }) => {
    capturedSelectorProps.onChange = props.onChange;
    return (
      <div
        data-testid="parent-node-selector"
        data-value={props.value ?? ""}
        data-default={props.defaultParentId ?? ""}
      />
    );
  },
}));

const { CreateBitDialog } = await import("@/components/grid/create-bit-dialog");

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

  const title = screen.getByText("Create Bit", { selector: "div" });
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

beforeEach(() => {
  capturedSelectorProps.onChange = undefined;
  calendarData.nodes = [];
});

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("CreateBitDialog", () => {
  it("says where a new bit lands", () => {
    render(
      <CreateBitDialog
        requireParent={true}
        onOpenChange={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        open={true}
      />,
    );

    expect(
      screen.getByText("Add a new bit. It takes the first empty cell from the middle."),
    ).toBeInTheDocument();
  });

  it("keeps the title, the error line and the buttons outside the scrolling fields (R24)", () => {
    render(
      <CreateBitDialog
        onOpenChange={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        open={true}
        requireParent={true}
      />,
    );

    const region = expectFitLayout();
    const submit = screen.getByRole("button", { name: "Create Bit" });
    expect(region).not.toContainElement(submit);
    expect(submit).toHaveAttribute("type", "submit");
    expect(submit.closest("form")).not.toBeNull();
    expect(region).toContainElement(screen.getByTestId("parent-node-selector"));
  });

  it("renders the Create Bit dialog with the title input", () => {
    render(
      <CreateBitDialog
        onOpenChange={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        open={true}
      />,
    );

    expect(screen.getByLabelText("Title")).toBeInTheDocument();
    // The dialog part is mocked here: the caller asks for the create kind (Task 281).
    expect(document.querySelector("[kind=create]")).not.toBeNull();
  });

  it("shows the deadline section when requireParent is not set", () => {
    render(
      <CreateBitDialog
        onOpenChange={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        open={true}
      />,
    );

    expect(screen.getByText("Deadline")).toBeInTheDocument();
  });

  it("does not render ParentNodeSelector when requireParent is false", () => {
    render(
      <CreateBitDialog
        onOpenChange={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        open={true}
      />,
    );

    expect(screen.queryByTestId("parent-node-selector")).not.toBeInTheDocument();
  });

  it("renders ParentNodeSelector when requireParent is true", () => {
    render(
      <CreateBitDialog
        onOpenChange={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        open={true}
        requireParent={true}
      />,
    );

    expect(screen.getByTestId("parent-node-selector")).toBeInTheDocument();
  });

  it("hides the deadline section when requireParent is true", () => {
    render(
      <CreateBitDialog
        onOpenChange={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        open={true}
        requireParent={true}
      />,
    );

    expect(screen.queryByText("Deadline")).not.toBeInTheDocument();
  });

  it("disables the Create Bit button when no parent is selected", () => {
    render(
      <CreateBitDialog
        onOpenChange={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        open={true}
        requireParent={true}
      />,
    );

    expect(screen.getByRole("button", { name: "Create Bit" })).toBeDisabled();
  });

  it("enables the Create Bit button after a parent is selected", () => {
    calendarData.nodes = [parentNode("node-x", "Projects")];
    render(
      <CreateBitDialog
        onOpenChange={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        open={true}
        requireParent={true}
      />,
    );

    act(() => {
      capturedSelectorProps.onChange?.("node-x");
    });

    expect(screen.getByRole("button", { name: "Create Bit" })).toBeEnabled();
  });

  it("submits the selected parent id when requireParent is true", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    calendarData.nodes = [parentNode("node-x", "Projects")];

    render(
      <CreateBitDialog
        onOpenChange={vi.fn()}
        onSubmit={onSubmit}
        open={true}
        requireParent={true}
      />,
    );

    act(() => {
      capturedSelectorProps.onChange?.("node-x");
    });

    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "Test Bit" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Bit" }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Test Bit",
          parentId: "node-x",
        }),
      );
    });
  });
  it("submits the selected parent's title with its id", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    calendarData.nodes = [parentNode("node-w", "Other"), parentNode("node-x", "Projects")];

    render(
      <CreateBitDialog
        onOpenChange={vi.fn()}
        onSubmit={onSubmit}
        open={true}
        requireParent={true}
      />,
    );

    act(() => {
      capturedSelectorProps.onChange?.("node-x");
    });
    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "Test Bit" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Bit" }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({ parentId: "node-x", parentTitle: "Projects" }),
      );
    });
  });

  it("treats a chosen parent that is no longer offered as unset (R23)", () => {
    calendarData.nodes = [parentNode("node-x", "Projects")];
    const props = {
      onOpenChange: vi.fn(),
      onSubmit: vi.fn().mockResolvedValue(undefined),
      open: true,
      requireParent: true,
    };
    const { rerender } = render(<CreateBitDialog {...props} />);

    act(() => {
      capturedSelectorProps.onChange?.("node-x");
    });
    expect(screen.getByRole("button", { name: "Create Bit" })).toBeEnabled();

    // Archived in another tab: the live list no longer holds it.
    calendarData.nodes = [];
    rerender(<CreateBitDialog {...props} />);

    expect(screen.getByTestId("parent-node-selector")).toHaveAttribute("data-value", "");
    expect(screen.getByRole("button", { name: "Create Bit" })).toBeDisabled();
  });

  it("never takes a system Node as the chosen parent", () => {
    calendarData.nodes = [parentNode("inbox", "Inbox", { systemRole: "inbox" })];
    render(
      <CreateBitDialog
        onOpenChange={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        open={true}
        requireParent={true}
      />,
    );

    act(() => {
      capturedSelectorProps.onChange?.("inbox");
    });

    expect(screen.getByRole("button", { name: "Create Bit" })).toBeDisabled();
  });

  it.each([
    ["the Inbox", parentNode("drilled", "Inbox", { systemRole: "inbox" })],
    ["the Archive", parentNode("drilled", "Archive", { systemRole: "archive_view" })],
    ["an archived Node", parentNode("drilled", "Old", { archivedAt: 5 })],
  ])("does not preselect a default parent that is %s", (_label, drilled) => {
    calendarData.nodes = [drilled];
    render(
      <CreateBitDialog
        defaultParentId="drilled"
        onOpenChange={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        open={true}
        requireParent={true}
      />,
    );

    const selector = screen.getByTestId("parent-node-selector");
    expect(selector).toHaveAttribute("data-value", "");
    expect(selector).toHaveAttribute("data-default", "");
    expect(screen.getByRole("button", { name: "Create Bit" })).toBeDisabled();
  });

  it("preselects a default parent that is a live ordinary Node", () => {
    calendarData.nodes = [parentNode("drilled", "Projects")];
    render(
      <CreateBitDialog
        defaultParentId="drilled"
        onOpenChange={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        open={true}
        requireParent={true}
      />,
    );

    const selector = screen.getByTestId("parent-node-selector");
    expect(selector).toHaveAttribute("data-value", "drilled");
    expect(selector).toHaveAttribute("data-default", "drilled");
  });

  it("sends no parent fields when requireParent is not set", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(
      <CreateBitDialog
        defaultParentId="node-x"
        onOpenChange={vi.fn()}
        onSubmit={onSubmit}
        open={true}
      />,
    );

    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "Test Bit" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Bit" }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });
    const values = onSubmit.mock.calls[0]?.[0] as Record<string, unknown>;
    expect(values).not.toHaveProperty("parentId");
    expect(values).not.toHaveProperty("parentTitle");
  });

  it("stays open with the typed title when the submit leaves an error", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onOpenChange = vi.fn();
    const reason = "“Projects” has no empty cell. Move or delete an item to make room.";

    const { rerender } = render(
      <CreateBitDialog
        defaultParentId="node-x"
        onOpenChange={onOpenChange}
        onSubmit={onSubmit}
        open={true}
      />,
    );

    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "Test Bit" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Bit" }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    rerender(
      <CreateBitDialog
        defaultParentId="node-x"
        error={reason}
        onOpenChange={onOpenChange}
        onSubmit={onSubmit}
        open={true}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(reason);
    expect(screen.getByLabelText("Title")).toHaveValue("Test Bit");
    expect(screen.getByRole("button", { name: "Create Bit" })).toBeEnabled();
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe("CreateBitDialog composition guard", () => {
async function flush() {
    await act(async () => {
      for (let i = 0; i < 10; i++) await Promise.resolve();
    });
  }

  function renderDialog() {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<CreateBitDialog onOpenChange={vi.fn()} onSubmit={onSubmit} open={true} />);
    fireEvent.change(screen.getByLabelText("Title"), { target: { value: "Bit" } });
    return onSubmit;
  }

  async function expectSequenceActsOnce(field: Element, onSubmit: ReturnType<typeof vi.fn>) {
    for (const kind of ENTER_SEQUENCE) {
      pressEnter(field, kind);
      await flush();
      expect(onSubmit).toHaveBeenCalledTimes(kind === "plain" ? 1 : 0);
    }
  }

  it("Title: Enter during IME composition does nothing; the Enter after composition acts once", async () => {
    const onSubmit = renderDialog();
    await expectSequenceActsOnce(screen.getByLabelText("Title"), onSubmit);
  });

  it("Deadline date: Enter during IME composition does nothing; the Enter after composition acts once", async () => {
    const onSubmit = renderDialog();
    const field = document.querySelector<HTMLInputElement>('input[type="date"]')!;
    expect(field).not.toBeNull();
    await expectSequenceActsOnce(field, onSubmit);
  });

  it("Deadline time: Enter during IME composition does nothing; the Enter after composition acts once", async () => {
    const onSubmit = renderDialog();
    const field = document.querySelector<HTMLInputElement>('input[type="time"]')!;
    expect(field).not.toBeNull();
    await expectSequenceActsOnce(field, onSubmit);
  });

  it("Description: the form guard leaves a textarea Enter alone", async () => {
    const onSubmit = renderDialog();
    const textarea = screen.getByLabelText("Description");
    expect(textarea.tagName).toBe("TEXTAREA");
    expect(pressEnter(textarea, "after-compositionend")).toBe(false);
    await flush();
    expect(onSubmit).not.toHaveBeenCalled();
  });
});
