import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, waitFor } from "@testing-library/react";
import { toast } from "sonner";
import { afterEach, describe, expect, it, vi } from "vitest";
import { AppToaster } from "@/components/feedback/app-toaster";
import { ToastPart } from "@/components/feedback/toast-part";

const setToastPaused = vi.hoisted(() => vi.fn());
vi.mock("@/lib/feedback/toast", () => ({ MAX_LIVE_TOASTS: 3, setToastPaused }));

afterEach(() => {
  act(() => {
    toast.dismiss();
  });
  cleanup();
  setToastPaused.mockClear();
});

async function showOne() {
  render(<AppToaster />);
  act(() => {
    // The toast helper is mocked here; a failure toast part, as the helper raises it (Task 282).
    toast.custom(() => <ToastPart language="en" text="Failed." tone="failure" />, { unstyled: true });
  });
  await waitFor(() => expect(document.querySelector("[data-sonner-toast]")).not.toBeNull());
  return document.querySelector<HTMLElement>("[data-sonner-toast]")!;
}

describe("AppToaster pause reports", () => {
  it("reports the pointer entering and leaving the stack", async () => {
    const item = await showOne();

    fireEvent.pointerOver(item, { pointerType: "mouse" });
    expect(setToastPaused).toHaveBeenLastCalledWith("pointer", true);

    fireEvent.pointerOut(item, { relatedTarget: document.body });
    expect(setToastPaused).toHaveBeenLastCalledWith("pointer", false);
  });

  it("keeps the pointer pause while the pointer moves between toasts of the stack", async () => {
    const item = await showOne();
    const inner = item.querySelector('[data-slot="toast-text"]')!;

    fireEvent.pointerOver(item, { pointerType: "mouse" });
    setToastPaused.mockClear();
    fireEvent.pointerOut(item, { relatedTarget: inner });

    expect(setToastPaused).not.toHaveBeenCalledWith("pointer", false);
  });

  it("reports focus entering and leaving the stack", async () => {
    const item = await showOne();
    const close = item.querySelector<HTMLElement>('[data-part="close"]')!;

    fireEvent.focusIn(close);
    expect(setToastPaused).toHaveBeenLastCalledWith("focus", true);

    fireEvent.focusOut(close, { relatedTarget: document.body });
    expect(setToastPaused).toHaveBeenLastCalledWith("focus", false);
  });

  it("clears both pauses when the toast under the pointer and the focus is removed", async () => {
    const item = await showOne();
    const close = item.querySelector<HTMLElement>('[data-part="close"]')!;
    fireEvent.pointerOver(item, { pointerType: "mouse" });
    act(() => close.focus());
    setToastPaused.mockClear();

    act(() => {
      toast.dismiss();
    });

    await waitFor(() => {
      expect(setToastPaused).toHaveBeenCalledWith("pointer", false);
      expect(setToastPaused).toHaveBeenCalledWith("focus", false);
    });
    expect(setToastPaused).not.toHaveBeenCalledWith("pointer", true);
    expect(setToastPaused).not.toHaveBeenCalledWith("focus", true);
  });

  it("clears the pointer pause when the pointer is seen outside the stack", async () => {
    await showOne();
    const outside = document.body.appendChild(document.createElement("button"));
    setToastPaused.mockClear();

    fireEvent.pointerOver(outside, { pointerType: "mouse" });

    expect(setToastPaused).toHaveBeenCalledWith("pointer", false);
  });

  // jsdom never matches `:hover`; a browser keeps it on what was tapped.
  it.each([
    ["touch", false],
    ["mouse", true],
  ])("a toast closed by %s: the pause for the pointer left on the stack is %s", async (pointerType, paused) => {
    const item = await showOne();
    act(() => void toast.custom(() => <ToastPart language="en" text="Other." tone="failure" />, { unstyled: true }));
    await waitFor(() => expect(document.querySelectorAll("[data-sonner-toast]")).toHaveLength(2));
    const matches = Element.prototype.matches;
    const hover = vi.spyOn(Element.prototype, "matches").mockImplementation(function (this: Element, selector: string) {
      return selector === ":hover" ? true : matches.call(this, selector);
    });
    const send = (type: string) => {
      const event = new Event(type, { bubbles: true });
      item.dispatchEvent(Object.assign(event, { pointerType, relatedTarget: null }));
    };
    send("pointerover");
    if (pointerType === "touch") send("pointerout");
    setToastPaused.mockClear();
    act(() => void item.remove());
    await waitFor(() => expect(setToastPaused).toHaveBeenCalledWith("focus", false));
    expect(setToastPaused.mock.calls.some(([reason, value]) => reason === "pointer" && value === true)).toBe(paused);
    hover.mockRestore();
  });

  it("never starts a pause for pointer and focus outside the stack", async () => {
    await showOne();
    const outside = document.body.appendChild(document.createElement("button"));

    fireEvent.pointerOver(outside, { pointerType: "mouse" });
    fireEvent.focusIn(outside);

    expect(setToastPaused).not.toHaveBeenCalledWith(expect.anything(), true);
  });
});
