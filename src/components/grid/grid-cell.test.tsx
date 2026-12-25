import "@testing-library/jest-dom/vitest";
import { cleanup, render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, describe, expect, it } from "vitest";
import { GridCell } from "./grid-cell";

afterEach(() => {
  cleanup();
});

describe("GridCell", () => {
  it("shows a plus affordance when an empty cell is dragged over", () => {
    const { container } = render(
      createElement(GridCell as never, {
        isDragOver: true,
        isEmpty: true,
        x: 0,
        y: 0,
      }),
    );

    expect(container.querySelector("svg")).not.toBeNull();
  });

  it("fills the cell with the drag-over affordance, whatever its size", () => {
    const { container } = render(
      <GridCell
        isDragOver={true}
        isEmpty={true}
        x={0}
        y={0}
      />,
    );

    const affordance = container.querySelector("svg")?.parentElement;

    expect(affordance).toHaveClass("h-full", "w-full");
    expect((container.firstChild as Element).className).not.toContain("min-h");
  });

  it("carries the class that draws its lines and its cross", () => {
    const { container } = render(
      <GridCell
        isDragOver={false}
        isEmpty={false}
        x={0}
        y={0}
      />,
    );

    expect(container.firstChild).toHaveClass("theme-grid-line");
  });
});
