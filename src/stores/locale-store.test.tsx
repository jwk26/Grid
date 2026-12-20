import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, renderHook } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { LANGUAGE_STORAGE_KEY } from "@/lib/locale/language";
import { useLanguage, useLocaleStore } from "./locale-store";

// Node.js 26 defines localStorage as undefined, so the store's storage needs a stub.
const storage = new Map<string, string>();
const localStorageMock = {
  getItem: (key: string) => storage.get(key) ?? null,
  setItem: vi.fn((key: string, value: string) => void storage.set(key, value)),
  removeItem: vi.fn((key: string) => void storage.delete(key)),
};

beforeAll(() => vi.stubGlobal("localStorage", localStorageMock));
afterAll(() => vi.unstubAllGlobals());

beforeEach(() => {
  storage.clear();
  useLocaleStore.setState({ language: "ko" });
  localStorageMock.setItem.mockClear();
});

afterEach(cleanup);

describe("locale store", () => {
  it("starts in Korean", () => {
    expect(useLocaleStore.getState().language).toBe("ko");
  });

  it("stores the chosen language as a plain id, which the no-flash script reads", () => {
    useLocaleStore.getState().setLanguage("en");
    expect(useLocaleStore.getState().language).toBe("en");
    expect(storage.get(LANGUAGE_STORAGE_KEY)).toBe("en");
  });

  it("reads a stored language", async () => {
    storage.set(LANGUAGE_STORAGE_KEY, "en");
    await useLocaleStore.persist.rehydrate();
    expect(useLocaleStore.getState().language).toBe("en");
  });

  it("reads an unknown stored value as Korean and leaves storage unchanged", async () => {
    useLocaleStore.setState({ language: "en" });
    storage.set(LANGUAGE_STORAGE_KEY, "fr");
    localStorageMock.setItem.mockClear();
    await useLocaleStore.persist.rehydrate();
    expect(useLocaleStore.getState().language).toBe("ko");
    expect(storage.get(LANGUAGE_STORAGE_KEY)).toBe("fr");
    expect(localStorageMock.setItem).not.toHaveBeenCalled();
  });
});

describe("useLanguage", () => {
  it("follows the store", () => {
    const { result } = renderHook(() => useLanguage());
    expect(result.current).toBe("ko");
    act(() => useLocaleStore.getState().setLanguage("en"));
    expect(result.current).toBe("en");
  });

  it("renders Korean on the server whatever the device stored, so hydration matches", () => {
    useLocaleStore.setState({ language: "en" });
    function Probe() {
      return <span>{useLanguage()}</span>;
    }
    expect(renderToString(<Probe />)).toContain("ko");
  });
});
