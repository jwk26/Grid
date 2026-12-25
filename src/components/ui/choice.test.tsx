import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ChoiceGroup, type Choice } from "./choice";

const chosen = vi.fn();
const OPTIONS: Choice<string | null>[] = [
  { value: "a", content: "A" },
  { value: "b", content: "B", isDim: true },
  { value: "c", content: "C" },
  { value: null, content: "None" },
];
function Row({ start = "a" as string | null }) {
  const [value, setValue] = useState<string | null>(start);
  return <ChoiceGroup part="radio" aria-label="Row" options={OPTIONS} value={value} onChoose={(next) => { chosen(next); setValue(next); }} />;
}
const at = (name: string) => screen.getByRole("radio", { name });
const press = (key: string, init = {}) => fireEvent.keyDown(document.activeElement!, { key, ...init });

afterEach(() => { cleanup(); chosen.mockClear(); });

describe("one of a few", () => {
  it("is one Tab stop, at the chosen one, or at the first while none is", () => {
    render(<Row start="c" />);
    expect(screen.getAllByRole("radio").map((radio) => radio.tabIndex)).toEqual([-1, -1, 0, -1]);
    cleanup();
    render(<Row start="gone" />);
    expect(at("A").tabIndex).toBe(0);
  });

  it("chooses with the arrows, round the ends and past a dimmed one", () => {
    render(<Row />);
    at("A").focus();
    press("ArrowRight");
    expect(at("C")).toHaveFocus();
    press("ArrowDown");
    expect(at("None")).toBeChecked();
    press("ArrowRight");
    expect(at("A")).toHaveFocus();
    press("ArrowLeft");
    expect(chosen.mock.calls.flat()).toEqual(["c", null, "a", null]);
  });

  it("moves neither the choice nor the focus while it is read-only", () => {
    render(<ChoiceGroup part="radio" aria-label="Row" readOnly options={OPTIONS} value="a" onChoose={chosen} />);
    at("A").focus();
    press("ArrowRight");
    fireEvent.click(at("C"));
    expect(at("A")).toHaveFocus();
    expect(chosen).not.toHaveBeenCalled();
  });

  it("leaves a chord to others, and a press on the chosen or a dimmed one does nothing", () => {
    render(<Row />);
    at("A").focus();
    press("ArrowRight", { metaKey: true });
    fireEvent.click(at("A"));
    fireEvent.click(at("B"));
    expect(chosen).not.toHaveBeenCalled();
  });
});
