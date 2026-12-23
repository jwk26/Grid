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

  it("uses the shared node footprint for the drag-over affordance", () => {
    const { container } = render(
      <GridCell
        isDragOver={true}
        isEmpty={true}
        x={0}
        y={0}
      />,
    );

    const affordance = container.querySelector("svg")?.parentElement;

    expect(affordance).toHaveClass(
      "h-[var(--grid-node-size)]",
      "w-[var(--grid-node-size)]",
      "max-h-full",
      "max-w-full",
    );
  });

  it("applies theme-grid-line class for CSS-variable-driven borders", () => {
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
