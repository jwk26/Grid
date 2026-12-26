import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createToastRows, toastCopy, type ToastRow } from "@/lib/copy/feedback";
import type { ToastPartProps } from "@/components/feedback/toast-part";

type Options = {
  id: string;
  duration: number;
  unstyled?: boolean;
  dismissible?: boolean;
  onDismiss: () => void;
  onAutoClose: () => void;
};

// Task 282: every toast is raised as the toast part through `toast.custom()`; the mock renders the
// part's element and keeps its props (tone, text, glyph, language, onClose).
const sonner = vi.hoisted(() => {
  const calls: { tone: string; text: string; props: Record<string, unknown>; options: Options }[] = [];
  return {
    calls,
    toast: {
      custom: vi.fn((jsx: (id: string) => { props: Record<string, unknown> }, options: Options) => {
        const element = jsx(options.id);
        calls.push({ tone: element.props.tone as string, text: element.props.text as string, props: element.props, options });
        return options.id;
      }),
      dismiss: vi.fn(),
    },
  };
});

vi.mock("sonner", () => ({ toast: sonner.toast }));

import {
  closeAllToasts,
  closeToast,
  replaceToast,
  resetToasts,
  setToastPaused,
  setToastUndoing,
  showActionToast,
  showNamedToast,
  showToast,
  showToastIn,
  type ActionToast,
} from "./toast";

const last = () => sonner.calls[sonner.calls.length - 1];
const partOf = (call: (typeof sonner.calls)[number]) => call.props as unknown as ToastPartProps;
const dismissed = () => sonner.toast.dismiss.mock.calls.map(([id]) => id);

function setHidden(hidden: boolean) {
  Object.defineProperty(document, "hidden", { configurable: true, value: hidden });
  document.dispatchEvent(new Event("visibilitychange"));
}

beforeEach(() => {
  vi.useFakeTimers();
  sonner.calls.length = 0;
  sonner.toast.dismiss.mockClear();
  resetToasts();
  setHidden(false);
});

afterEach(() => {
  vi.useRealTimers();
});

const rowOf = (key: string, tone: ToastRow["tone"] = "failure"): ToastRow =>
  ({ key, tone, single: () => `${key} single`, counted: (count) => `${key} x${count}` });

describe("showToast kinds", () => {
  it("raises each tone as the toast part with the helper owning the time", () => {
    showToast(toastCopy.restoreSucceeded, "A");
    showToast(toastCopy.rolledBackMove, "B");
    showToast(toastCopy.offlineWrite);

    expect(sonner.toast.custom).toHaveBeenCalledTimes(3);
    expect(sonner.calls.map((call) => call.tone)).toEqual(["success", "failure", "warning"]);
    for (const call of sonner.calls) expect(call.options.duration).toBe(Infinity);
  });

  it("carries the Wi-Fi glyph on the offline write row only", () => {
    showToast(toastCopy.offlineWrite);
    expect(partOf(last()).glyph).toBe("wifi-off");
    showToast(toastCopy.rolledBackMove, "A");
    expect(partOf(last()).glyph).toBeUndefined();
  });

  it("raises a toast in English for today's screens", () => {
    showToast(toastCopy.rolledBackMove, "A");
    expect(partOf(last()).language).toBe("en");
  });

  it("raises a toast in its caller's language and keeps it on an update", () => {
    showToastIn("ko", toastCopy.rolledBackMove, "A");
    expect(partOf(last()).language).toBe("ko");
    showToast(toastCopy.rolledBackEdit, "B");
    expect(new Set(sonner.calls.map((call) => call.options.id)).size).toBe(1);
    expect(partOf(last()).language).toBe("ko");
  });

  it("closes the toast and forgets its key from the close part", () => {
    showToast(toastCopy.rolledBackMove, "A");
    const id = last().options.id;
    partOf(last()).onClose?.();
    expect(dismissed()).toEqual([id]);

    showToast(toastCopy.rolledBackMove, "B");
    expect(last().options.id).not.toBe(id);
    expect(last().text).toBe("Couldn't move “B”. It's back where it was.");
  });
});

describe("showToast bursts", () => {
  it("updates one toast to the counted form on a repeat of the same key", () => {
    showToast(toastCopy.rolledBackMove, "A");
    showToast(toastCopy.rolledBackEdit, "B");
    showToast(toastCopy.rolledBackCreate, "C");

    expect(sonner.calls).toHaveLength(3);
    expect(new Set(sonner.calls.map((call) => call.options.id)).size).toBe(1);
    expect(sonner.calls[0].text).toBe("Couldn't move “A”. It's back where it was.");
    expect(sonner.calls[1].text).toBe("Couldn't save 2 changes. They were put back.");
    expect(sonner.calls[2].text).toBe("Couldn't save 3 changes. They were put back.");
  });

  it("shows the latest single text for a key with no counted form", () => {
    showToast(toastCopy.restoreBlocked, "A");
    showToast(toastCopy.restoreBlocked, "B");

    expect(new Set(sonner.calls.map((call) => call.options.id)).size).toBe(1);
    expect(last().text).toBe("Couldn't restore “B”. Its Grid has no empty cell.");
  });

  it("never merges rows of different keys or tones", () => {
    showToast(toastCopy.restoreSucceeded, "A");
    showToast(toastCopy.permanentDeleteSucceeded, "B");

    expect(sonner.calls[0].options.id).not.toBe(sonner.calls[1].options.id);
    expect(sonner.calls[0].text).toBe("Restored “A”.");
    expect(sonner.calls[1].text).toBe("Deleted “B” permanently.");
  });

  it("starts the count again once the toast has left", () => {
    showToast(toastCopy.rolledBackMove, "A");
    showToast(toastCopy.rolledBackMove, "B");
    vi.advanceTimersByTime(6000);
    showToast(toastCopy.rolledBackMove, "C");

    expect(last().text).toBe("Couldn't move “C”. It's back where it was.");
    expect(last().options.id).not.toBe(sonner.calls[0].options.id);
  });

  it("starts the count again after the close button", () => {
    showToast(toastCopy.rolledBackMove, "A");
    last().options.onDismiss();
    showToast(toastCopy.rolledBackMove, "B");

    expect(last().text).toBe("Couldn't move “B”. It's back where it was.");
  });

  it("lets at most three kinds live and dismisses the oldest for a fourth", () => {
    showToast(rowOf("a"));
    showToast(rowOf("b"));
    showToast(rowOf("c"));
    expect(sonner.toast.dismiss).not.toHaveBeenCalled();

    showToast(rowOf("d"));
    expect(dismissed()).toEqual([sonner.calls[0].options.id]);

    showToast(rowOf("e"));
    expect(dismissed()).toEqual([sonner.calls[0].options.id, sonner.calls[1].options.id]);
  });

  it("does not count a kind that was dismissed for room as a live repeat", () => {
    showToast(rowOf("a"));
    showToast(rowOf("b"));
    showToast(rowOf("c"));
    showToast(rowOf("d"));
    showToast(rowOf("a"));

    expect(last().text).toBe("a single");
  });
});

describe("showToast timing", () => {
  it("closes a success at 4 seconds", () => {
    showToast(toastCopy.restoreSucceeded, "A");
    vi.advanceTimersByTime(3999);
    expect(sonner.toast.dismiss).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(dismissed()).toEqual([last().options.id]);
  });

  it("closes a failure and a warning at 6 seconds", () => {
    showToast(toastCopy.rolledBackMove, "A");
    showToast(toastCopy.offlineWrite);
    vi.advanceTimersByTime(5999);
    expect(sonner.toast.dismiss).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(sonner.toast.dismiss).toHaveBeenCalledTimes(2);
  });

  it("restarts the time on a repeat", () => {
    showToast(toastCopy.rolledBackMove, "A");
    vi.advanceTimersByTime(5000);
    showToast(toastCopy.rolledBackMove, "B");
    vi.advanceTimersByTime(5000);
    expect(sonner.toast.dismiss).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1000);
    expect(sonner.toast.dismiss).toHaveBeenCalledTimes(1);
  });

  it("runs each kind on its own clock", () => {
    showToast(toastCopy.restoreSucceeded, "A");
    vi.advanceTimersByTime(2000);
    showToast(toastCopy.rolledBackMove, "B");
    vi.advanceTimersByTime(2000);
    expect(dismissed()).toEqual([sonner.calls[0].options.id]);
  });

  it("pauses while the pointer is over the stack and resumes the remaining time", () => {
    showToast(toastCopy.restoreSucceeded, "A");
    vi.advanceTimersByTime(3000);
    setToastPaused("pointer", true);
    vi.advanceTimersByTime(60_000);
    expect(sonner.toast.dismiss).not.toHaveBeenCalled();
    setToastPaused("pointer", false);
    vi.advanceTimersByTime(999);
    expect(sonner.toast.dismiss).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(sonner.toast.dismiss).toHaveBeenCalledTimes(1);
  });

  it("pauses while focus is inside the stack", () => {
    showToast(toastCopy.rolledBackMove, "A");
    setToastPaused("focus", true);
    vi.advanceTimersByTime(60_000);
    expect(sonner.toast.dismiss).not.toHaveBeenCalled();
    setToastPaused("focus", false);
    vi.advanceTimersByTime(6000);
    expect(sonner.toast.dismiss).toHaveBeenCalledTimes(1);
  });

  it("stays paused until every reason has ended", () => {
    showToast(toastCopy.rolledBackMove, "A");
    setToastPaused("pointer", true);
    setToastPaused("focus", true);
    setToastPaused("pointer", false);
    vi.advanceTimersByTime(60_000);
    expect(sonner.toast.dismiss).not.toHaveBeenCalled();
  });

  it("pauses while the tab is hidden", () => {
    showToast(toastCopy.rolledBackMove, "A");
    vi.advanceTimersByTime(2000);
    setHidden(true);
    vi.advanceTimersByTime(60_000);
    expect(sonner.toast.dismiss).not.toHaveBeenCalled();
    setHidden(false);
    vi.advanceTimersByTime(4000);
    expect(sonner.toast.dismiss).toHaveBeenCalledTimes(1);
  });

  it("starts a toast shown in a hidden tab only when the tab returns", () => {
    setHidden(true);
    showToast(toastCopy.rolledBackMove, "A");
    vi.advanceTimersByTime(60_000);
    expect(sonner.toast.dismiss).not.toHaveBeenCalled();
    setHidden(false);
    vi.advanceTimersByTime(6000);
    expect(sonner.toast.dismiss).toHaveBeenCalledTimes(1);
  });
});

// Phase 60 (Task 285): a toast with an action (Undo, Retry). Its id is the helper's own and outlives
// sonner's, so a caller follows one Move to Trash from Undo to its end.
describe("showActionToast", () => {
  const moved: ToastRow<[string]> = { key: "moved", tone: "success", glyph: "trash", single: (title) => `Moved ${title}` };
  const failed: ToastRow<[string]> = { key: "restore-failed", tone: "failure", single: (title) => `Failed ${title}` };
  const undo = (title: string, onPress: () => void = () => {}): ActionToast<[string]> => ({
    language: "ko",
    row: moved,
    args: [title],
    action: { label: "Undo", onPress },
  });
  const retry = (title: string, onPress: () => void = () => {}): ActionToast<[string]> => ({
    language: "ko",
    row: failed,
    args: [title],
    action: { label: "Retry", onPress },
  });

  it("draws the row with its action, its glyph and a running line", () => {
    showActionToast(undo("A"));
    expect(last().text).toBe("Moved A");
    expect(partOf(last()).language).toBe("ko");
    expect(partOf(last()).glyph).toBe("trash");
    expect(partOf(last()).action?.label).toBe("Undo");
    expect(partOf(last()).timer?.duration).toBe(6000);
  });

  it("draws no action and no line on a toast that only informs", () => {
    showToast(toastCopy.rolledBackMove, "A");
    expect(partOf(last()).action).toBeUndefined();
    expect(partOf(last()).timer).toBeUndefined();
  });

  it("stays 6 seconds whatever its tone", () => {
    showActionToast(undo("A"));
    vi.advanceTimersByTime(5999);
    expect(sonner.toast.dismiss).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(dismissed()).toEqual([last().options.id]);
  });

  it("draws no line for a button that nothing is lost without, and still stays 6 seconds", () => {
    showActionToast({ ...undo("A"), hasTimer: false });
    expect(partOf(last()).action?.label).toBe("Undo");
    expect(partOf(last()).timer).toBeUndefined();
    vi.advanceTimersByTime(5999);
    expect(sonner.toast.dismiss).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(dismissed()).toEqual([last().options.id]);
  });

  it("shows the newest name when a create toast repeats", () => {
    const { created } = createToastRows("ko");
    showToastIn("ko", created, "우유 사기");
    showToastIn("ko", created, "치과");
    expect(sonner.calls.map((call) => call.text)).toEqual(["'우유 사기'를 만들었어요", "'치과'를 만들었어요"]);
    expect(sonner.calls[0].options.id).toBe(sonner.calls[1].options.id);
  });

  it("never merges with a toast of the same row", () => {
    const first = showActionToast(undo("A"));
    const second = showActionToast(undo("B"));
    expect(first).not.toBe(second);
    expect(sonner.calls[0].options.id).not.toBe(sonner.calls[1].options.id);
    expect(sonner.calls.map((call) => call.text)).toEqual(["Moved A", "Moved B"]);
  });

  it("pushes the oldest out for a fourth", () => {
    for (const title of ["A", "B", "C", "D"]) showActionToast(undo(title));
    expect(dismissed()).toEqual([sonner.calls[0].options.id]);
  });

  it("switches to Undoing in the same toast, with no action, no line and no swipe", () => {
    const id = showActionToast(undo("A"));
    setToastUndoing(id);
    expect(last().options.id).toBe(sonner.calls[0].options.id);
    expect(partOf(last()).undoing).toBe(true);
    expect(partOf(last()).action).toBeUndefined();
    expect(partOf(last()).timer).toBeUndefined();
    expect(last().options.dismissible).toBe(false);
  });

  it.each([
    ["the pointer leaves", () => (setToastPaused("pointer", true), setToastPaused("pointer", false))],
    ["focus leaves", () => (setToastPaused("focus", true), setToastPaused("focus", false))],
    ["the tab returns", () => (setHidden(true), setHidden(false))],
  ])("holds Undoing open when %s", (_label, change) => {
    const id = showActionToast(undo("A"));
    vi.advanceTimersByTime(3000);
    setToastUndoing(id);
    change();
    vi.advanceTimersByTime(60_000);
    expect(sonner.toast.dismiss).not.toHaveBeenCalled();
  });

  it("replaces Undoing with a new row that runs a fresh 6 seconds on a new line", () => {
    const id = showActionToast(undo("A"));
    const firstRun = partOf(last()).timer?.run;
    vi.advanceTimersByTime(5000);
    setToastUndoing(id);
    replaceToast(id, retry("A"));

    expect(last().options.id).toBe(sonner.calls[0].options.id);
    expect(last().text).toBe("Failed A");
    expect(partOf(last()).undoing).toBeFalsy();
    expect(last().options.dismissible).toBe(true);
    expect(partOf(last()).timer?.run).not.toBe(firstRun);
    vi.advanceTimersByTime(5999);
    expect(sonner.toast.dismiss).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(sonner.toast.dismiss).toHaveBeenCalledTimes(1);
  });

  it("restarts the line when a toast is replaced without an Undoing between", () => {
    const id = showActionToast(undo("A"));
    const firstRun = partOf(last()).timer?.run;
    replaceToast(id, undo("A"));
    expect(partOf(last()).timer?.run).not.toBe(firstRun);
  });

  it("replaces with a row that only informs: no action, no line, still 6 seconds", () => {
    const id = showActionToast(undo("A"));
    setToastUndoing(id);
    replaceToast(id, { language: "ko", row: failed, args: ["A"] });
    expect(partOf(last()).action).toBeUndefined();
    expect(partOf(last()).timer).toBeUndefined();
    vi.advanceTimersByTime(6000);
    expect(sonner.toast.dismiss).toHaveBeenCalledTimes(1);
  });

  it("gives a success that only informs its 4 seconds", () => {
    const id = showActionToast(undo("A"));
    replaceToast(id, { language: "ko", row: moved, args: ["A"] });
    vi.advanceTimersByTime(4000);
    expect(sonner.toast.dismiss).toHaveBeenCalledTimes(1);
  });

  it("tells the line what its clock has left, a hidden tab's time not counted", () => {
    showActionToast(undo("A"));
    const remaining = partOf(last()).timer!.remaining!;
    vi.advanceTimersByTime(1500);
    expect(remaining()).toBe(4500);
    setHidden(true);
    vi.advanceTimersByTime(4000);
    expect(remaining()).toBe(4500);
    setHidden(false);
    vi.advanceTimersByTime(500);
    expect(remaining()).toBe(4000);
  });

  it("raises a pushed-out toast again under the same id, and still follows it", () => {
    const id = showActionToast(undo("A"));
    setToastUndoing(id);
    for (const key of ["a", "b", "c"]) showToast(rowOf(key));
    const old = sonner.calls[0].options.id;
    expect(dismissed()).toEqual([old]);

    replaceToast(id, retry("A"));
    const raised = last().options.id;
    expect(raised).not.toBe(old);
    expect(last().text).toBe("Failed A");

    setToastUndoing(id);
    expect(last().options.id).toBe(raised);
    expect(partOf(last()).undoing).toBe(true);
    closeToast(id);
    expect(dismissed()).toContain(raised);
  });

  it("ignores Undoing and close for a toast that has left", () => {
    const id = showActionToast(undo("A"));
    closeToast(id);
    const drawn = sonner.calls.length;
    setToastUndoing(id);
    closeToast(id);
    expect(sonner.calls).toHaveLength(drawn);
    expect(sonner.toast.dismiss).toHaveBeenCalledTimes(1);
  });

  it("runs the action once per run, and only while the toast is live", () => {
    const onPress = vi.fn();
    const id = showActionToast(undo("A", onPress));
    const press = partOf(last()).action!.onPress;
    press();
    press();
    expect(onPress).toHaveBeenCalledTimes(1);

    replaceToast(id, undo("A", onPress));
    press();
    expect(onPress).toHaveBeenCalledTimes(1);
    partOf(last()).action!.onPress();
    expect(onPress).toHaveBeenCalledTimes(2);

    replaceToast(id, undo("A", onPress));
    const leaving = partOf(last()).action!.onPress;
    closeToast(id);
    leaving();
    expect(onPress).toHaveBeenCalledTimes(2);
  });

  it("closes from its close part", () => {
    showActionToast(undo("A"));
    partOf(last()).onClose?.();
    expect(dismissed()).toEqual([last().options.id]);
  });
});

describe("showNamedToast (Phase 67, Task 314)", () => {
  const { failed, accountLimit } = createToastRows("ko");
  const names = () => sonner.calls.map(({ text }) => /'(.*)'/.exec(text)?.[1]);

  it("gives every title a toast of its own, three at most, for 6 seconds", () => {
    for (const title of ["우유", "빵", "계란"]) showNamedToast("ko", failed, title);
    expect(names()).toEqual(["우유", "빵", "계란"]);
    expect(new Set(sonner.calls.map(({ options }) => options.id)).size).toBe(3);
    expect(partOf(last())).toMatchObject({ tone: "failure", language: "ko", action: undefined, timer: undefined });
    expect(dismissed()).toEqual([]);
    showNamedToast("ko", accountLimit, "치즈", "bit");
    expect(dismissed()).toEqual([sonner.calls[0].options.id]);
    vi.advanceTimersByTime(5_999);
    expect(dismissed()).toHaveLength(1);
    vi.advanceTimersByTime(1);
    expect(dismissed()).toHaveLength(4);
  });

  it("renews the toast of the same title refused for the same reason, and only that", () => {
    showNamedToast("ko", failed, "우유");
    const { id } = last().options;
    vi.advanceTimersByTime(5_000);
    showNamedToast("ko", failed, "우유");
    expect(last().options.id).toBe(id);
    expect(last().text).toBe(sonner.calls[0].text);
    vi.advanceTimersByTime(5_000);
    expect(dismissed()).toEqual([]);
    showNamedToast("ko", accountLimit, "우유", "bit");
    expect(last().options.id).not.toBe(id);
  });

  it("pushes out the one that was raised or renewed longest ago", () => {
    for (const title of ["우유", "빵", "계란", "우유", "치즈"]) showNamedToast("ko", failed, title);
    expect(dismissed()).toEqual([sonner.calls[1].options.id]);
  });
});

describe("closeAllToasts (Phase 60, Task 286)", () => {
  it("closes every toast, one held on Undoing included, and a later answer to it raises nothing by itself", () => {
    showToast(toastCopy.restoreSucceeded, "A");
    const id = showActionToast({ language: "ko", row: rowOf("undo"), args: [], action: { label: "되돌리기", onPress: vi.fn() } });
    setToastUndoing(id);
    const raised = sonner.calls.length;

    closeAllToasts();
    expect(new Set(dismissed())).toEqual(new Set(sonner.calls.map((call) => call.options.id)));
    closeToast(id);
    vi.advanceTimersByTime(10_000);
    expect(sonner.calls).toHaveLength(raised);
  });
});
