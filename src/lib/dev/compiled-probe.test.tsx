import { cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { useCompiledProbe } from "./compiled-probe";
import { CompiledProbe } from "./compiled-probe-component";

afterEach(cleanup);

describe("the app's code runs as the React Compiler compiles it (vitest.config.ts)", () => {
  it("in a .ts file", () => {
    const { result, rerender } = renderHook(() => useCompiledProbe());
    const first = result.current;
    rerender();
    expect(result.current).toBe(first);
  });

  it("in a .tsx file", () => {
    const seen: object[] = [];
    const view = () => <CompiledProbe onDraw={(value) => seen.push(value)} />;
    const { rerender } = render(view());
    fireEvent.click(screen.getByText("probe"));
    rerender(view());
    fireEvent.click(screen.getByText("probe"));
    expect(seen).toHaveLength(2);
    expect(seen[1]).toBe(seen[0]);
  });
});
