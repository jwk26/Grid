import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { ENTER_SEQUENCE, pressEnter } from "@/lib/locale/ime-test-utils";
import { showTitleDropped } from "@/lib/feedback/create-refusal";
import type { Chunk } from "@/types";
import { ChunkItem } from "./chunk-item";

vi.mock("@/lib/feedback/create-refusal", () => ({ showTitleDropped: vi.fn() }));

afterEach(() => {
  cleanup();
  vi.mocked(showTitleDropped).mockClear();
  vi.useRealTimers();
});

type Props = Partial<Parameters<typeof ChunkItem>[0]>;
const item = (title: string, props: Props = {}) => (
  <ChunkItem
    chunk={{ ...baseEntities.chunk, id: "c1", title } as Chunk}
    due={{ deadline: null, deadlineAllDay: false }}
    onChoose={vi.fn()}
    onHold={vi.fn()}
    onTimeDone={vi.fn()}
    onTypeTime={vi.fn()}
    refusedLine={null}
    onDelete={vi.fn(async () => "gone" as const)}
    onEdit={vi.fn(async () => true)}
    onToggle={vi.fn()}
    pressOver={async () => {}}
    {...props}
  />
);
const field = () => screen.getByRole<HTMLTextAreaElement>("textbox", { name: "Title" });
const isOpen = () => screen.queryByRole("textbox") !== null;
const type = (value: string) => fireEvent.change(field(), { target: { value } });
/** Leaves the field as a press elsewhere does. */
const leave = () => act(async () => void field().blur());
const press = (title: string) => fireEvent.click(screen.getByText(title));

describe("ChunkItem delete (group 3)", () => {
  it("is busy at once, shows the loader after 300 ms and ignores a second press", async () => {
    vi.useFakeTimers();
    let release!: () => void;
    const onDelete = vi.fn(() => new Promise<"there">((resolve) => (release = () => resolve("there"))));
    render(item("Step one", { onDelete }));
    const button = screen.getByRole("button", { name: "Delete 'Step one'" });

    await act(async () => void fireEvent.click(button));
    expect(button).toHaveAttribute("aria-busy", "true");
    // Not `disabled`, which would drop the focus.
    expect(button).toBeEnabled();
    expect(button).toHaveAttribute("aria-disabled", "true");
    expect(within(button).queryByRole("img")).not.toBeInTheDocument();

    fireEvent.click(button);
    expect(onDelete).toHaveBeenCalledTimes(1);

    await act(async () => void vi.advanceTimersByTime(300));
    expect(within(button).getByRole("img", { name: "Deleting…" })).toBeInTheDocument();

    await act(async () => release());
    expect(button).not.toHaveAttribute("aria-disabled");
  });
});

it("names its circle by the step and by what a press does", () => {
  const { rerender } = render(item("Step one"));
  expect(screen.getByRole("button", { name: "Step one Mark as done" })).not.toHaveAttribute("data-checked");
  rerender(item("Step one", { chunk: { ...baseEntities.chunk, id: "c1", title: "Step one", status: "complete" } as Chunk }));
  expect(screen.getByRole("button", { name: "Step one Mark as not done" })).toHaveAttribute("data-checked");
});

describe("a step's title", () => {
  it("does nothing on an Enter that ends a syllable; the one after it saves once and leaves the focus on the title", async () => {
    const onEdit = vi.fn(async () => true);
    render(item("Step one", { onEdit }));
    press("Step one");
    expect(field()).toHaveFocus();
    type("Renamed");
    for (const kind of ENTER_SEQUENCE) {
      const input = field();
      await act(async () => void pressEnter(input, kind));
      if (kind !== "plain") {
        expect(field()).toHaveFocus();
        expect(onEdit).not.toHaveBeenCalled();
      }
    }
    expect(onEdit).toHaveBeenCalledExactlyOnceWith("c1", "Renamed");
    expect(isOpen()).toBe(false);
    expect(document.activeElement).toHaveAttribute("data-slot", "title-rest");
  });

  it("is left alone when nothing was typed, though it has changed since", async () => {
    const onEdit = vi.fn(async () => true);
    const { rerender } = render(item("Step one", { onEdit }));
    press("Step one");
    rerender(item("Newer", { onEdit }));
    expect(field()).toHaveValue("Newer");
    await leave();
    expect(onEdit).not.toHaveBeenCalled();
    expect(screen.getByText("Newer")).toBeInTheDocument();
  });

  it("stays in the open field when its save is refused, and is sent when that is left again", async () => {
    const onEdit = vi.fn(async () => false);
    render(item("Step one", { onEdit }));
    press("Step one");
    type("Typed");
    await leave();
    expect(field()).toHaveValue("Typed");
    act(() => field().focus());
    await leave();
    expect(onEdit).toHaveBeenCalledTimes(2);
  });

  it("opens again for a refusal that comes after it was folded", async () => {
    let answer!: (kept: boolean) => void;
    render(item("Step one", { onEdit: () => new Promise((resolve) => (answer = resolve)) }));
    press("Step one");
    type("Typed");
    await leave();
    expect(isOpen()).toBe(false);
    expect(screen.getByText("Typed")).toBeInTheDocument();
    await act(async () => answer(false));
    expect(field()).toHaveValue("Typed");
  });

  it("loses nothing that was typed or left again while an earlier save was on its way", async () => {
    const answers: ((kept: boolean) => void)[] = [];
    const onEdit = vi.fn(() => new Promise<boolean>((resolve) => answers.push(resolve)));
    const { rerender } = render(item("Step one", { onEdit }));
    press("Step one");
    type("Typed");
    await leave();
    rerender(item("Typed", { onEdit }));
    press("Typed");
    await leave();
    expect(onEdit).toHaveBeenCalledOnce();

    press("Typed");
    type("Newer");
    await leave();
    // The older one is refused: it is not this text's answer.
    await act(async () => answers[0](false));
    expect(isOpen()).toBe(false);
    expect(screen.getByText("Newer")).toBeInTheDocument();
    press("Newer");
    type("Newer ");
    await leave();
    expect(onEdit).toHaveBeenCalledTimes(2);
    rerender(item("Newer", { onEdit }));
    await act(async () => answers[1](true));
    expect(onEdit).toHaveBeenLastCalledWith("c1", "Newer");
    rerender(item("From another tab", { onEdit }));
    expect(screen.getByText("From another tab")).toBeInTheDocument();
  });

  it.each([true, false])("does not close or change under the user when an answer comes (kept: %s)", async (kept) => {
    let answer!: (kept: boolean) => void;
    render(item("Step one", { onEdit: () => new Promise((resolve) => (answer = resolve)) }));
    press("Step one");
    type("Typed");
    await leave();
    press("Typed");
    type("Typed ");
    await act(async () => answer(kept));
    expect(field()).toHaveValue("Typed ");
    expect(field()).toHaveFocus();
  });

  it("drops what was typed on Esc, stays where it is, and leaves an Esc that ends a syllable to the text", async () => {
    const onEdit = vi.fn(async () => true);
    render(item("Step one", { onEdit }));
    press("Step one");
    type("Typed");
    expect(fireEvent.keyDown(field(), { key: "Escape", keyCode: 229, isComposing: true })).toBe(true);
    expect(field()).toHaveValue("Typed");
    // Taken, so the window stays.
    expect(fireEvent.keyDown(field(), { key: "Escape" })).toBe(false);
    expect(screen.getByText("Step one").parentElement).toHaveFocus();
    expect(onEdit).not.toHaveBeenCalled();
  });

  it("goes back to the stored one when it was emptied", async () => {
    const onEdit = vi.fn(async () => true);
    render(item("Step one", { onEdit }));
    press("Step one");
    type("  ");
    await leave();
    expect(screen.getByText("Step one")).toBeInTheDocument();
    expect(onEdit).not.toHaveBeenCalled();
  });

  it("is not cut and not saved over the limit: the field stays and says why", async () => {
    const onEdit = vi.fn(async () => true);
    render(item("Step one", { onEdit }));
    press("Step one");
    type("가".repeat(201));
    await leave();
    expect(field()).toHaveValue("가".repeat(201));
    expect(screen.getByRole("status")).toHaveTextContent("Titles can be up to 200 characters");
    act(() => field().focus());
    fireEvent.keyDown(field(), { key: "Enter" });
    expect(field()).toHaveFocus();
    expect(onEdit).not.toHaveBeenCalled();
    type("가".repeat(200));
    await leave();
    expect(onEdit).toHaveBeenCalledOnce();
  });

  it("folds only once the press that left it is over", async () => {
    let end!: () => void;
    render(item("Step one", { pressOver: () => new Promise((resolve) => (end = resolve)) }));
    press("Step one");
    type("Typed");
    await leave();
    expect(isOpen()).toBe(true);
    await act(async () => end());
    expect(isOpen()).toBe(false);
  });

  it.each([
    ["goes with its step, which another tab deleted", "Typed", null, 1],
    ["was over the limit as the window closed", "가".repeat(201), null, 1],
    ["was typed back", "Step one", null, 0],
    ["belongs to a step deleted here", "가".repeat(201), true, 0],
    ["belongs to a step whose delete was refused", "가".repeat(201), false, 1],
  ])("is told by a toast when it %s", async (_case, text, isGone, toasts) => {
    const { unmount } = render(item("Step one", { onDelete: async () => (isGone === true ? "gone" : "there") }));
    press("Step one");
    type(text);
    if (isGone !== null) {
      const trash = screen.getByRole("button", { name: "Delete 'Step one'" });
      // Answered before the row goes, and pressed twice.
      await act(async () => {
        fireEvent.click(trash);
        fireEvent.click(trash);
      });
    }
    unmount();
    expect(showTitleDropped).toHaveBeenCalledTimes(toasts);
  });
});
