import "@testing-library/jest-dom/vitest";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { GridCell } from "./grid-cell";

afterEach(cleanup);

describe("GridCell", () => {
  it("carries the class that draws its lines and its cross, and has no height of its own", () => {
    const { container } = render(<GridCell x={0} y={0} />);
    expect(container.firstChild).toHaveClass("theme-grid-line");
    expect((container.firstChild as Element).className).not.toContain("min-h");
  });

  it("shows its + only while it is marked", () => {
    const { container, rerender } = render(<GridCell x={0} y={0} />);
    expect(container.querySelector("svg")).toBeNull();
    rerender(<GridCell isMarked x={0} y={0} />);
    expect(container.querySelector("svg")).not.toBeNull();
  });
});
