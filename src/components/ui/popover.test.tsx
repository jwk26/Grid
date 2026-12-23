import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";

afterEach(cleanup);

it("opens by a held key and does not press what it holds by the repeats", () => {
  const onKeyDown = vi.fn();
  render(
    <Popover>
      <PopoverTrigger onKeyDown={onKeyDown}>Open</PopoverTrigger>
      <PopoverContent>
        <button type="button">First</button>
      </PopoverContent>
    </Popover>,
  );
  const trigger = screen.getByRole("button", { name: "Open" });
  // jsdom presses no button by a key; `false` means the browser would not either.
  expect(fireEvent.keyDown(trigger, { key: "Enter" })).toBe(true);
  expect(onKeyDown).toHaveBeenCalledOnce();
  fireEvent.click(trigger);
  const first = screen.getByRole("button", { name: "First" });
  expect(fireEvent.keyDown(first, { key: "Enter", repeat: true })).toBe(false);
  fireEvent.keyUp(first, { key: "Enter" });
  expect(fireEvent.keyDown(first, { key: "Enter" })).toBe(true);
});
