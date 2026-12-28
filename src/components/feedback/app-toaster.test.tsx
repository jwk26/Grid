import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { AppToaster } from "@/components/feedback/app-toaster";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { toastCopy, type ToastRow } from "@/lib/copy/feedback";
import { closeToast, resetToasts, setToastUndoing, showActionToast, showToast, showToastIn } from "@/lib/feedback/toast";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";

// The app's Toaster with the real toast helper: from Task 282 every toast is the toast part inside
// sonner's stack.

beforeEach(() => {
  useToastAnchorStore.getState().reset();
  resetToasts();
  // jsdom has no pointer capture, which sonner takes on a press.
  HTMLElement.prototype.setPointerCapture ??= () => {};
});

afterEach(() => {
  act(() => {
    toast.dismiss();
  });
  resetToasts();
  cleanup();
});

function stack(container: HTMLElement) {
  return container.ownerDocument.querySelector<HTMLElement>("[data-sonner-toaster]");
}

function parts() {
  return Array.from(document.querySelectorAll<HTMLElement>('[data-sonner-toast] [data-surface="toast"]'));
}

function partWith(text: string) {
  return parts().find((part) => part.textContent?.includes(text)) ?? null;
}

// sonner publishes to the Toaster asynchronously, so wait for the toasts to render.
async function show(publish: () => void, count = 1) {
  act(() => {
    publish();
  });
  await waitFor(() => {
    expect(parts().length).toBeGreaterThanOrEqual(count);
  });
}

const rowOf = (key: string, tone: ToastRow["tone"] = "failure"): ToastRow => ({
  key,
  tone,
  single: () => `${key} text`,
});

describe("AppToaster", () => {
  it("sits at the top-left, at the breadcrumb row right of the sidebar", async () => {
    const { container } = render(<AppToaster />);
    await show(() => showToast(toastCopy.restoreSucceeded, "A"));

    const list = stack(container);
    expect(list).toHaveAttribute("data-y-position", "top");
    expect(list).toHaveAttribute("data-x-position", "left");
    expect(list?.style.getPropertyValue("--offset-top")).toBe("12px");
    expect(list?.style.getPropertyValue("--offset-left")).toBe("calc(var(--sidebar-width) + 12px)");
    expect(list).toHaveClass("toast-stack");
  });

  it("lets the stack grow to the toast's maximum width", async () => {
    const { container } = render(<AppToaster />);
    await show(() => showToast(toastCopy.restoreSucceeded, "A"));

    expect(stack(container)?.style.getPropertyValue("--width")).toBe("var(--toast-max-width)");
  });

  it("moves below the breadcrumb while one is shown", async () => {
    const { container } = render(<AppToaster />);
    await show(() => showToast(toastCopy.restoreSucceeded, "A"));

    act(() => useToastAnchorStore.getState().setBreadcrumbBottom(62));
    expect(stack(container)?.style.getPropertyValue("--offset-top")).toBe("70px");

    act(() => useToastAnchorStore.getState().setBreadcrumbBottom(null));
    expect(stack(container)?.style.getPropertyValue("--offset-top")).toBe("12px");
  });

  it("marks the stack while a Node or Bit is dragged", async () => {
    const { container } = render(<AppToaster />);
    await show(() => showToast(toastCopy.restoreSucceeded, "A"));
    expect(stack(container)).not.toHaveClass("toast-stack-dragging");

    act(() => useToastAnchorStore.getState().setDragActive(true));
    expect(stack(container)).toHaveClass("toast-stack-dragging");

    act(() => useToastAnchorStore.getState().setDragActive(false));
    expect(stack(container)).not.toHaveClass("toast-stack-dragging");
  });

  it("draws each kind as the toast part with its icon, and marks only a failure", async () => {
    render(<AppToaster />);
    await show(() => {
      showToast(rowOf("s", "success"));
      showToast(rowOf("w", "warning"));
      showToast(rowOf("f", "failure"));
    }, 3);

    expect(partWith("s text")?.querySelector("[data-toast-icon]")).toHaveAttribute("data-toast-icon", "check");
    expect(partWith("w text")?.querySelector("[data-toast-icon]")).toHaveAttribute("data-toast-icon", "exclamation");
    expect(partWith("f text")?.querySelector("[data-toast-icon]")).toHaveTextContent("!");
    expect(partWith("s text")).not.toHaveAttribute("data-tone");
    expect(partWith("w text")).not.toHaveAttribute("data-tone");
    expect(partWith("f text")).toHaveAttribute("data-tone", "fail");
    for (const part of parts()) expect(part.closest("[data-sonner-toast]")).toHaveAttribute("data-styled", "false");
  });

  it("shows the crossed Wi-Fi icon for the offline write-attempt warning", async () => {
    render(<AppToaster />);
    await show(() => showToast(toastCopy.offlineWrite));

    expect(parts()[0].querySelector("[data-toast-icon]")).toHaveAttribute("data-toast-icon", "wifi-off");
    expect(parts()[0].querySelector("[data-toast-icon] svg")).toBeInTheDocument();
  });

  it("gives every kind a close part named in English on today's screens", async () => {
    render(<AppToaster />);
    await show(() => {
      showToast(rowOf("s", "success"));
      showToast(rowOf("w", "warning"));
      showToast(rowOf("f", "failure"));
    }, 3);

    expect(partWith("s text")?.querySelector('[data-part="close"]')).toHaveAttribute("aria-label", "Close");
    expect(partWith("w text")?.querySelector('[data-part="close"]')).toHaveAttribute("aria-label", "Close");
    expect(partWith("f text")?.querySelector('[data-part="close"]')).toHaveAttribute("aria-label", "Close");
  });

  it("names the close in the language of a redrawn screen's toast", async () => {
    render(<AppToaster />);
    await show(() => showToastIn("ko", rowOf("f", "failure")));

    expect(parts()[0].querySelector('[data-part="close"]')).toHaveAttribute("aria-label", "닫기");
  });

  it("removes the toast with its close part", async () => {
    render(<AppToaster />);
    await show(() => showToast(rowOf("f", "failure")));

    fireEvent.click(parts()[0].querySelector('[data-part="close"]')!);
    await waitFor(() => {
      expect(document.querySelector('[data-sonner-toast]:not([data-removed="true"])')).toBeNull();
    });
  });

  it("never folds the stack: without the pointer, with the focus come and gone, and during a drag", async () => {
    render(<AppToaster />);
    await show(() => ["f", "w", "s"].forEach((key) => showToast(rowOf(key, "failure"))), 3);
    const areOpen = () => waitFor(() => {
      const items = [...document.querySelectorAll("[data-sonner-toast]")];
      expect(items.map((item) => item.getAttribute("data-expanded"))).toEqual(["true", "true", "true"]);
    });
    await areOpen();
    act(() => partWith("f text")?.querySelector<HTMLElement>('[data-part="close"]')?.focus());
    act(() => (document.activeElement as HTMLElement).blur());
    await areOpen();
    fireEvent.mouseEnter(document.querySelector("[data-sonner-toaster]")!);
    fireEvent.mouseLeave(document.querySelector("[data-sonner-toaster]")!);
    await areOpen();
    act(() => useToastAnchorStore.setState({ dragActive: true }));
    await areOpen();
    act(() => useToastAnchorStore.setState({ dragActive: false }));
  });

  // sonner returns focus only on a blur, and keeps the old element for later when a focused toast is
  // simply removed; the last toast to go would then pull focus out of the field the user is in by then.
  it.each([
    ["its close part", '[data-part="close"]'],
    ["the toast itself, as after Undo by keyboard", null],
  ])("gives focus back at once when a toast closes with focus on %s", async (_label, selector) => {
    render(
      <>
        <button type="button">opener</button>
        <input aria-label="field" />
        <AppToaster />
      </>,
    );
    const opener = document.querySelector<HTMLElement>("button")!;
    const field = document.querySelector("input")!;
    let id = "";
    await show(() => {
      showToast(rowOf("stays"));
      id = showActionToast({ language: "en", row: rowOf("goes"), args: [], action: { label: "Undo", onPress: () => {} } });
    }, 2);
    opener.focus();
    const item = partWith("goes text")!.closest<HTMLElement>("[data-sonner-toast]")!;
    act(() => (selector ? item.querySelector<HTMLElement>(selector)! : item).focus());
    act(() => closeToast(id));
    expect(opener).toHaveFocus();

    field.focus();
    act(() => toast.dismiss());
    await waitFor(() => expect(document.querySelector("[data-sonner-toast]")).toBeNull());
    expect(field).toHaveFocus();
  });

  it("takes no focus from a pointer press", async () => {
    render(<AppToaster />);
    await show(() => showToast(rowOf("f", "failure")));
    // An unprevented mouse press focuses what is under it.
    expect(fireEvent.mouseDown(parts()[0].querySelector('[data-slot="toast-text"]')!)).toBe(false);
    expect(fireEvent.mouseDown(parts()[0].querySelector('[data-part="close"]')!)).toBe(false);
    expect(fireEvent.mouseDown(document.body)).toBe(true);
  });

  it("clears a text selection on a press, which would stop sonner's swipe, but not a field's", async () => {
    render(
      <>
        <p>some text</p>
        <input aria-label="field" />
        <AppToaster />
      </>,
    );
    await show(() => showToast(rowOf("f", "failure")));
    const select = () => window.getSelection()!.selectAllChildren(document.querySelector("p")!);
    select();
    fireEvent.mouseDown(parts()[0]);
    expect(window.getSelection()!.toString()).toBe("");

    select();
    document.querySelector("input")!.focus();
    const clear = vi.spyOn(Selection.prototype, "removeAllRanges");
    fireEvent.mouseDown(parts()[0]);
    expect(clear).not.toHaveBeenCalled();
    clear.mockRestore();
  });

  // A menu trigger prevents the default of its `pointerdown`, and then no `mousedown` follows.
  it.each([
    ["pointerdown", () => new MouseEvent("pointerdown", { bubbles: true, cancelable: true })],
    ["mousedown", () => new MouseEvent("mousedown", { bubbles: true, cancelable: true })],
  ])("lets a %s outside the stack take focus from a toast, not sonner's return of it", async (_label, press) => {
    render(
      <>
        <button type="button">opener</button>
        <input aria-label="field" />
        <AppToaster />
      </>,
    );
    await show(() => showToast(rowOf("f", "failure")));
    document.querySelector<HTMLElement>("button")!.focus();
    act(() => parts()[0].querySelector<HTMLElement>('[data-part="close"]')!.focus());
    const field = document.querySelector("input")!;
    // The press itself makes sonner give focus back; what was pressed can then take it.
    fireEvent(field, press());
    expect(document.querySelector("button")).toHaveFocus();
    act(() => field.focus());
    expect(field).toHaveFocus();
  });

  // Radix counts a press outside an open layer as its dismissal.
  it.each([
    [
      "dialog",
      <Dialog defaultOpen key="dialog">
        <DialogContent aria-describedby={undefined}>
          <DialogTitle>Create</DialogTitle>
          <input aria-label="title" defaultValue="typed" />
        </DialogContent>
      </Dialog>,
    ],
    [
      "menu",
      <DropdownMenu defaultOpen key="menu">
        <DropdownMenuTrigger>open</DropdownMenuTrigger>
        <DropdownMenuContent>
          <DropdownMenuItem>Edit</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>,
    ],
    [
      "popover",
      <Popover defaultOpen key="popover">
        <PopoverTrigger>open</PopoverTrigger>
        <PopoverContent aria-label="picker">date</PopoverContent>
      </Popover>,
    ],
  ])("runs the action over an open %s and leaves it open", async (role, layer) => {
    const onPress = vi.fn();
    render(
      <>
        {layer}
        <AppToaster />
      </>,
    );
    await show(() => {
      showActionToast({ language: "en", row: rowOf("moved", "success"), args: [], action: { label: "Undo", onPress } });
    });
    // Radix listens for the press from the next task on.
    await act(() => new Promise((resolve) => setTimeout(resolve, 0)));
    const open = () => document.querySelector(role === "menu" ? '[role="menu"]' : '[role="dialog"]');
    const undo = parts()[0].querySelector<HTMLElement>('[data-part="button"]')!;
    expect(open()).toBeInTheDocument();
    act(() => {
      fireEvent.pointerDown(undo);
      fireEvent.mouseDown(undo);
      fireEvent.click(undo, { detail: 1 });
    });
    expect(onPress).toHaveBeenCalledTimes(1);
    expect(open()).toBeInTheDocument();

    act(() => {
      fireEvent.pointerDown(document.body);
      fireEvent.click(document.body);
    });
    await waitFor(() => expect(open()).toBeNull());
  });

  it.each([
    ["the place it had before the toast", true],
    ["the toast, when that place is gone", false],
  ])("gives the focus of an action pressed by key to %s", async (_label, stays) => {
    render(
      <>
        <button type="button">cell</button>
        <AppToaster />
      </>,
    );
    await show(() => {
      const id = showActionToast({ language: "en", row: rowOf("moved", "success"), args: [], action: { label: "Undo", onPress: () => setToastUndoing(id) } });
    });
    const cell = [...document.querySelectorAll("button")].find((button) => button.textContent === "cell")!;
    cell.focus();
    const undo = parts()[0].querySelector<HTMLElement>('[data-part="button"]')!;
    act(() => undo.focus());
    if (!stays) cell.disabled = true;
    act(() => void fireEvent.click(undo, { detail: 0 }));
    expect(stays ? cell : document.querySelector("[data-sonner-toast]")).toHaveFocus();
  });

  it("shows at most three toasts", async () => {
    render(<AppToaster />);
    act(() => {
      for (let index = 0; index < 5; index += 1) {
        toast.custom(() => <div data-surface="toast">{`Failed ${index}.`}</div>, { id: `failed-${index}` });
      }
    });
    await waitFor(() => expect(document.querySelectorAll("[data-sonner-toast]").length).toBeGreaterThanOrEqual(5));

    const toasts = Array.from(document.querySelectorAll("[data-sonner-toast]"));
    expect(toasts.filter((item) => item.getAttribute("data-visible") === "true")).toHaveLength(3);
  });
});
