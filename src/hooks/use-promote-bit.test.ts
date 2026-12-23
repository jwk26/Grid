import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { markReported } from "@/lib/db/write-failure";
import { useLocaleStore } from "@/stores/locale-store";
import { promoteBit, useIsPromoting } from "./use-promote-bit";

const store = vi.hoisted(() => ({ promoteBitToNode: vi.fn() }));
const showToastIn = vi.hoisted(() => vi.fn());
vi.mock("@/lib/db/datastore", () => ({ getDataStore: () => Promise.resolve(store) }));
vi.mock("@/lib/feedback/toast", () => ({ showToastIn }));

const bit = { id: "b1", title: "보고서" };

beforeEach(() => {
  vi.resetAllMocks();
  useLocaleStore.setState({ language: "ko" });
});

describe("promoteBit", () => {
  it("keeps the Bit busy until the answer and sends one request for two presses", async () => {
    let answer!: (value: unknown) => void;
    store.promoteBitToNode.mockReturnValue(new Promise((resolve) => (answer = resolve)));
    const { result } = renderHook(() => useIsPromoting("b1"));
    const other = renderHook(() => useIsPromoting("b2"));

    let first!: Promise<boolean>;
    await act(async () => {
      first = promoteBit(bit);
      expect(await promoteBit(bit)).toBe(false);
    });
    expect(result.current).toBe(true);
    expect(other.result.current).toBe(false);
    expect(store.promoteBitToNode).toHaveBeenCalledOnce();

    await act(async () => {
      answer({ id: "n1" });
      expect(await first).toBe(true);
    });
    expect(result.current).toBe(false);
    expect(showToastIn).not.toHaveBeenCalled();
  });

  it.each<[string, Error, boolean]>([
    ["a refusal", new WriteRejectedError("grid_full", { code: "grid_full" }), true],
    ["no answer and still a Bit", new WriteOutcomeUnknownError(false), true],
    ["no answer and nothing settled", new WriteOutcomeUnknownError(null), false],
    ["offline", markReported(new WriteOfflineError()), false],
    ["an answer after the account was left", markReported(new Error("left")), false],
  ])("%s: not a Node, told %s", async (_, error, told) => {
    store.promoteBitToNode.mockRejectedValue(error);
    const { result } = renderHook(() => useIsPromoting("b1"));
    await act(async () => expect(await promoteBit(bit)).toBe(false));
    expect(result.current).toBe(false);
    expect(showToastIn).toHaveBeenCalledTimes(told ? 1 : 0);
    if (told) {
      const [language, row, title] = showToastIn.mock.calls[0];
      expect(language).toBe("ko");
      expect(row.single(title)).toBe("'보고서'를 프로젝트로 올리지 못했어요.");
    }
  });

  it("counts no answer as done when the refetch shows the Bit gone", async () => {
    store.promoteBitToNode.mockRejectedValue(new WriteOutcomeUnknownError(true));
    await act(async () => expect(await promoteBit(bit)).toBe(true));
    expect(showToastIn).not.toHaveBeenCalled();
  });
});
