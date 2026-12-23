import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import type { ToastPartProps } from "@/components/feedback/toast-part";
import { baseEntities } from "@/lib/db/boundary-cases";
import { WriteOfflineError } from "@/lib/db/write-errors";
import { markReported } from "@/lib/db/write-failure";

// Task 286: the owner with the real toast helper; only `sonner` and the store are replaced.

const sonner = vi.hoisted(() => {
  const shown = new Map<string, { props: unknown }>();
  return {
    shown,
    toast: {
      custom: vi.fn((jsx: (id: string) => { props: unknown }, options: { id: string }) => {
        shown.set(options.id, jsx(options.id));
        return options.id;
      }),
      dismiss: vi.fn((id: string) => shown.delete(id)),
    },
  };
});
vi.mock("sonner", () => ({ toast: sonner.toast }));

const rows = new Map<string, Record<string, unknown>>();
const store = {
  getBit: vi.fn(async (id: string) => rows.get(id)),
  softDeleteBit: vi.fn(async (id: string) => void rows.set(id, { ...rows.get(id), deletedAt: 9 })),
  restoreBit: vi.fn(async (id: string) => void rows.set(id, { ...rows.get(id), deletedAt: null })),
};
vi.mock("@/lib/db/datastore", () => ({ getDataStore: async () => store }));

import { resetToasts } from "@/lib/feedback/toast";
import { useMoveToTrash } from "./use-move-to-trash";

const toasts = () => [...sonner.shown.values()].map(({ props }) => props as ToastPartProps);
const texts = () => toasts().map(({ text }) => text);
const tick = (ms = 0) => act(() => vi.advanceTimersByTimeAsync(ms));

beforeEach(() => {
  vi.useFakeTimers();
  resetToasts();
  sonner.shown.clear();
  vi.clearAllMocks();
  for (const id of ["a", "b"]) rows.set(id, { ...baseEntities.bit, id, title: id, deletedAt: null, archivedAt: null });
});
afterEach(() => vi.useRealTimers());

it("keeps one toast per item, returns it to Undo for a new 6 seconds after an offline press, then undoes", async () => {
  const move = renderHook(() => useMoveToTrash()).result.current;
  await move({ id: "a", type: "bit" });
  await tick(4000);
  await move({ id: "b", type: "bit" });
  expect(texts()).toEqual(["'a'을(를) 휴지통으로 옮겼어요", "'b'을(를) 휴지통으로 옮겼어요"]);

  store.restoreBit.mockRejectedValueOnce(markReported(new WriteOfflineError()));
  toasts()[0].action!.onPress();
  expect(toasts()[0]).toMatchObject({ undoing: true, action: undefined });
  await tick();
  expect(toasts()[0]).toMatchObject({ undoing: false, action: { label: "되돌리기" } });
  await tick(5900);
  expect(texts()).toEqual(["'a'을(를) 휴지통으로 옮겼어요", "'b'을(를) 휴지통으로 옮겼어요"]);

  toasts()[0].action!.onPress();
  await tick();
  expect(texts()).toEqual(["'b'을(를) 휴지통으로 옮겼어요"]);
  await tick(200);
  expect(texts()).toEqual([]);
  expect(rows.get("a")).toMatchObject({ deletedAt: null });
  expect(rows.get("b")).toMatchObject({ deletedAt: 9 });
});
