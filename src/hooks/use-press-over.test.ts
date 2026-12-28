import { act, fireEvent, renderHook } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { usePressOver } from "./use-press-over";

const wait = (ms: number) => act(async () => void (await new Promise((resolve) => setTimeout(resolve, ms))));

it("waits for a second press that begins before the first is over, and for nothing without one", async () => {
  const { result } = renderHook(() => usePressOver());
  await result.current();
  const over = vi.fn();
  fireEvent.pointerDown(document.body);
  void result.current().then(over);
  fireEvent.pointerUp(document.body);
  fireEvent.pointerDown(document.body);
  await wait(120);
  expect(over).not.toHaveBeenCalled();
  fireEvent.pointerUp(document.body);
  await wait(120);
  expect(over).toHaveBeenCalledOnce();
});

it("lets go when its window closes during a press", async () => {
  const { result, unmount } = renderHook(() => usePressOver());
  fireEvent.pointerDown(document.body);
  const over = result.current();
  unmount();
  await over;
});
