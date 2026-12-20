import "@testing-library/jest-dom/vitest";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ScrollArea } from "./scroll-area";

afterEach(cleanup);

// The scroll part's slot (Task 282); its look lives in `src/app/parts.css`.
describe("ScrollArea slots", () => {
  it("carries data-part=scroll on its root", () => {
    const { container } = render(<ScrollArea className="h-20">rows</ScrollArea>);
    expect(container.querySelector('[data-slot="scroll-area"]')).toHaveAttribute("data-part", "scroll");
  });
});
