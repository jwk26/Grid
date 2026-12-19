import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, render } from "@testing-library/react";
import { defineCopy } from "@/lib/copy/resource";
import { useLocaleStore } from "@/stores/locale-store";
import { RedrawnScreen, useScreenCopy, useScreenLanguage } from "./redrawn-screen";

beforeAll(() => vi.stubGlobal("localStorage", { getItem: () => null, setItem: () => {}, removeItem: () => {} }));
afterAll(() => vi.unstubAllGlobals());
beforeEach(() => useLocaleStore.setState({ language: "ko" }));
afterEach(cleanup);

const COPY = defineCopy<{ cancel: string }>({ cancel: { ko: "취소", en: "Cancel" } });

function Part() {
  const language = useScreenLanguage();
  const copy = useScreenCopy(COPY);
  return (
    <span data-testid="part">
      {language}:{copy.cancel}
    </span>
  );
}

describe("screen language", () => {
  it("is English on a screen not yet redrawn, whatever the device language", () => {
    const { getByTestId } = render(<Part />);
    expect(getByTestId("part").textContent).toBe("en:Cancel");
  });

  it("follows the device language inside a redrawn screen", () => {
    const { getByTestId } = render(
      <RedrawnScreen>
        <Part />
      </RedrawnScreen>,
    );
    expect(getByTestId("part").textContent).toBe("ko:취소");
    act(() => useLocaleStore.getState().setLanguage("en"));
    expect(getByTestId("part").textContent).toBe("en:Cancel");
  });
});
