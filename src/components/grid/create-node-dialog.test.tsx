import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import type { ComponentPropsWithoutRef, PropsWithChildren } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ENTER_SEQUENCE, pressEnter } from "@/lib/locale/ime-test-utils";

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
  DateFirstDeadlinePicker: ({
    onChange,
  }: {
    onChange: (value: { deadline: number | null; deadlineAllDay: boolean }) => void;
  }) => (
    <div data-testid="deadline-picker">
      <button
        onClick={() =>
          onChange({
            deadline: new Date(2026, 3, 22, 9, 30).getTime(),
            deadlineAllDay: false,
          })
        }
        type="button"
      >
        Set deadline
      </button>
    </div>
  ),
}));

vi.mock("@/lib/constants/color-palette", () => ({
  getRandomColor: () => "#3b82f6",
}));

const { CreateNodeDialog } = await import("@/components/grid/create-node-dialog");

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

  const title = screen.getByText("Create Node", { selector: "div" });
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

afterEach(() => {
  cleanup();
  vi.clearAllMocks();
});

describe("CreateNodeDialog", () => {
  it("says where a new node lands", () => {
    render(
      <CreateNodeDialog
        level={1}
        onOpenChange={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        open={true}
      />,
    );

    expect(
      screen.getByText("Add a new node. It takes the first empty cell from the left."),
    ).toBeInTheDocument();
    // The dialog part is mocked here: the caller asks for the create kind (Task 281).
    expect(document.querySelector("[kind=create]")).not.toBeNull();
  });

  it("keeps the title, the error line and the buttons outside the scrolling fields (R24)", () => {
    render(
      <CreateNodeDialog
        level={1}
        onOpenChange={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        open={true}
      />,
    );

    const region = expectFitLayout();
    const submit = screen.getByRole("button", { name: "Create Node" });
    expect(region).not.toContainElement(submit);
    expect(submit).toHaveAttribute("type", "submit");
    expect(submit.closest("form")).not.toBeNull();
    expect(region).toContainElement(screen.getByTestId("deadline-picker"));
  });

  it("omits the deadline section at level 0", () => {
    render(
      <CreateNodeDialog
        level={0}
        onOpenChange={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        open={true}
      />,
    );

    expect(screen.queryByText("Deadline")).not.toBeInTheDocument();
    expect(screen.queryByTestId("deadline-picker")).not.toBeInTheDocument();
  });

  it("shows the deadline section at level 1", () => {
    render(
      <CreateNodeDialog
        level={1}
        onOpenChange={vi.fn()}
        onSubmit={vi.fn().mockResolvedValue(undefined)}
        open={true}
      />,
    );

    expect(screen.getByText("Deadline")).toBeInTheDocument();
    expect(screen.getByTestId("deadline-picker")).toBeInTheDocument();
  });

  it("submits the selected deadline values", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const selectedDeadline = new Date(2026, 3, 22, 9, 30).getTime();

    render(
      <CreateNodeDialog
        level={1}
        onOpenChange={vi.fn()}
        onSubmit={onSubmit}
        open={true}
      />,
    );

    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "Plan launch" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Set deadline" }));
    fireEvent.click(screen.getByRole("button", { name: "Create Node" }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          title: "Plan launch",
          deadline: selectedDeadline,
          deadlineAllDay: false,
        }),
      );
    });
  });
  it("stays open with the typed title when the submit leaves an error", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    const onOpenChange = vi.fn();
    const reason = "“Home” has no empty cell. Move or delete an item to make room.";

    const { rerender } = render(
      <CreateNodeDialog
        level={0}
        onOpenChange={onOpenChange}
        onSubmit={onSubmit}
        open={true}
      />,
    );

    fireEvent.change(screen.getByLabelText("Title"), {
      target: { value: "Plan launch" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create Node" }));
    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledTimes(1);
    });

    rerender(
      <CreateNodeDialog
        error={reason}
        level={0}
        onOpenChange={onOpenChange}
        onSubmit={onSubmit}
        open={true}
      />,
    );

    expect(screen.getByRole("alert")).toHaveTextContent(reason);
    expect(screen.getByLabelText("Title")).toHaveValue("Plan launch");
    expect(screen.getByRole("button", { name: "Create Node" })).toBeEnabled();
    expect(onOpenChange).not.toHaveBeenCalled();
  });
});

describe("CreateNodeDialog composition guard", () => {
  it("Title: Enter during IME composition does nothing; the Enter after composition acts once", async () => {
    const onSubmit = vi.fn().mockResolvedValue(undefined);
    render(<CreateNodeDialog level={0} onOpenChange={vi.fn()} onSubmit={onSubmit} open={true} />);
    const field = screen.getByLabelText("Title");
    fireEvent.change(field, { target: { value: "Node" } });

    for (const kind of ENTER_SEQUENCE) {
      await act(async () => {
        pressEnter(field, kind);
        for (let i = 0; i < 10; i++) await Promise.resolve();
      });
      expect(onSubmit).toHaveBeenCalledTimes(kind === "plain" ? 1 : 0);
    }
  });
});
