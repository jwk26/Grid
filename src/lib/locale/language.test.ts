import { afterEach, describe, expect, it } from "vitest";
import {
  DEFAULT_LANGUAGE,
  LANGUAGES,
  LANGUAGE_STORAGE_KEY,
  buildLanguageNoFlashScript,
  isLanguage,
  resolveLanguage,
} from "./language";

describe("language", () => {
  it("knows Korean and English, Korean first", () => {
    expect([...LANGUAGES]).toEqual(["ko", "en"]);
    expect(DEFAULT_LANGUAGE).toBe("ko");
    expect(LANGUAGE_STORAGE_KEY).toBe("griddo-language");
  });

  it("accepts only the two ids and resolves anything else to Korean", () => {
    expect(isLanguage("ko")).toBe(true);
    expect(isLanguage("en")).toBe(true);
    for (const value of ["", "KO", "en-US", "ja", null, undefined, 1]) {
      expect(isLanguage(value)).toBe(false);
      expect(resolveLanguage(value)).toBe("ko");
    }
    expect(resolveLanguage("en")).toBe("en");
  });

  describe("no-flash script", () => {
    afterEach(() => {
      document.documentElement.lang = "";
    });

    // Node 26 leaves `localStorage` undefined, so each run installs its own storage.
    function run(stored: string | null, options: { throws?: boolean } = {}) {
      const writes: string[] = [];
      const original = Object.getOwnPropertyDescriptor(globalThis, "localStorage");
      Object.defineProperty(globalThis, "localStorage", {
        configurable: true,
        value: {
          getItem: (key: string) => {
            if (options.throws) throw new Error("blocked");
            return key === LANGUAGE_STORAGE_KEY ? stored : null;
          },
          setItem: (key: string) => writes.push(key),
          removeItem: (key: string) => writes.push(key),
        },
      });
      try {
        new Function(buildLanguageNoFlashScript())();
      } finally {
        if (original) Object.defineProperty(globalThis, "localStorage", original);
        else delete (globalThis as { localStorage?: unknown }).localStorage;
      }
      return writes;
    }

    it("sets lang=ko on a new device", () => {
      run(null);
      expect(document.documentElement.lang).toBe("ko");
    });

    it("sets the stored language", () => {
      run("en");
      expect(document.documentElement.lang).toBe("en");
    });

    it("sets Korean for an unknown stored value and never writes storage", () => {
      expect(run("fr")).toEqual([]);
      expect(document.documentElement.lang).toBe("ko");
    });

    it("sets Korean when storage throws", () => {
      run("en", { throws: true });
      expect(document.documentElement.lang).toBe("ko");
    });
  });
});
