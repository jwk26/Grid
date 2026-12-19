import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import { renderToString } from "react-dom/server";
import { useLocaleStore } from "@/stores/locale-store";
import { LanguageProvider } from "./language-provider";

beforeAll(() => vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} }));
afterAll(() => vi.unstubAllGlobals());
beforeEach(() => useLocaleStore.setState({ language: "ko" }));
afterEach(() => {
  cleanup();
  document.documentElement.lang = "";
});

describe("LanguageProvider", () => {
  it("keeps <html lang> in step with the device language without remounting its children", () => {
    const mounts = vi.fn();
    function Child() {
      mounts();
      return <input aria-label="draft" defaultValue="" />;
    }
    const { getByLabelText } = render(
      <LanguageProvider>
        <Child />
      </LanguageProvider>,
    );
    expect(document.documentElement.lang).toBe("ko");
    const input = getByLabelText("draft") as HTMLInputElement;
    input.value = "초안";

    act(() => useLocaleStore.getState().setLanguage("en"));
    expect(document.documentElement.lang).toBe("en");
    expect(getByLabelText("draft")).toBe(input);
    expect(input.value).toBe("초안");

    act(() => useLocaleStore.getState().setLanguage("ko"));
    expect(document.documentElement.lang).toBe("ko");
    expect(mounts).toHaveBeenCalledTimes(1);
  });

  it("never sets Korean on an English device while it hydrates", () => {
    document.documentElement.lang = "en";
    useLocaleStore.setState({ language: "en" });
    const seen: string[] = [];
    const observer = new MutationObserver(() => seen.push(document.documentElement.lang));
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
    // Hydrate server HTML, as the app does: the hydration pass reads the server language (Korean).
    const container = document.createElement("div");
    container.innerHTML = renderToString(<LanguageProvider>content</LanguageProvider>);
    document.body.appendChild(container);
    render(<LanguageProvider>content</LanguageProvider>, { container, hydrate: true });
    seen.push(...observer.takeRecords().map(() => document.documentElement.lang));
    observer.disconnect();
    expect(seen).toEqual([]);
    expect(document.documentElement.lang).toBe("en");
  });
});
