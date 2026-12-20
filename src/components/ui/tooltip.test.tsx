import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { tailForSide, Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";

beforeAll(() => {
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

afterEach(cleanup);

describe("Tooltip slots (Task 281)", () => {
  it.each([
    ["bottom", "up"],
    ["top", "down"],
    ["left", "right"],
    ["right", "left"],
  ] as const)("a balloon placed on the %s side has its tail pointing %s", (side, tail) => {
    expect(tailForSide(side)).toBe(tail);
  });

  it("is a balloon surface whose tail follows the side Radix placed it on", async () => {
    render(
      <TooltipProvider>
        <Tooltip open>
          <TooltipTrigger>Week</TooltipTrigger>
          <TooltipContent side="bottom">주간 W</TooltipContent>
        </Tooltip>
      </TooltipProvider>,
    );
    const balloon = await waitFor(() => {
      const el = document.querySelector('[data-slot="tooltip-content"]');
      expect(el).not.toBeNull();
      return el as HTMLElement;
    });
    expect(balloon).toHaveAttribute("data-surface", "balloon");
    await waitFor(() => expect(balloon).toHaveAttribute("data-tail", tailForSide(balloon.getAttribute("data-side") as "bottom")));
    // Radix moves the balloon to the other side when it would leave the window: the tail follows.
    balloon.setAttribute("data-side", "top");
    await waitFor(() => expect(balloon).toHaveAttribute("data-tail", "down"));
    expect(balloon.className).not.toMatch(/\bbg-foreground\b|\brounded-md\b|\bpx-3\b/);
    expect(screen.getAllByText("주간 W").length).toBeGreaterThan(0);
  });
});
