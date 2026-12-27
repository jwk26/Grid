import { act, renderHook } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { useDeadlineQuestion, type Judgement } from "./use-deadline-question";

const dropUnseenAnswers = vi.hoisted(() => vi.fn());
vi.mock("@/lib/launcher-open", () => ({ dropUnseenAnswers }));

// A choice and its parent as plain numbers: later than it asks, later than ten times it is refused.
const judge = (choice: number, parent: number): Judgement => (choice <= parent ? "fits" : choice > parent * 10 ? "refuse" : "ask");
const onSettled = vi.fn();
const mount = (parents: number | null) => renderHook((now: { parents: number | null }) => useDeadlineQuestion({ parents: now.parents, judge, onSettled }), { initialProps: { parents } });

beforeEach(() => vi.clearAllMocks());

it("asks, and lets go of the choice once the parent's date fits it or refuses it", () => {
  for (const [parent, judgement] of [[20, "fits"], [1, "refuse"]] as const) {
    onSettled.mockClear();
    const { result, rerender } = mount(5);
    act(() => result.current.ask(12));
    expect(result.current.asked).toEqual({ choice: 12, parents: 5 });
    rerender({ parents: parent });
    expect(result.current.asked).toBeNull();
    expect(onSettled).toHaveBeenCalledExactlyOnceWith(12, judgement);
  }
});

it("after a refusal it shows the parent that was read, and gives nothing back while the window still has the old one", () => {
  const { result, rerender } = mount(20);
  act(() => result.current.ask(12, 5));
  // The keys that were on their way do not answer it.
  expect(dropUnseenAnswers).toHaveBeenCalledOnce();
  expect(result.current.asked).toEqual({ choice: 12, parents: 5 });
  rerender({ parents: 20 });
  expect(onSettled).not.toHaveBeenCalled();
  rerender({ parents: 6 });
  expect(result.current.asked).toEqual({ choice: 12, parents: 6 });
  rerender({ parents: 20 });
  expect(onSettled).toHaveBeenCalledExactlyOnceWith(12, "fits");
});

it("goes without a word when the parent is gone, or when it is closed", () => {
  const { result, rerender } = mount(5);
  act(() => result.current.ask(12));
  rerender({ parents: null });
  rerender({ parents: 20 });
  act(() => result.current.close());
  expect(result.current.asked).toBeNull();
  expect(onSettled).not.toHaveBeenCalled();
});
