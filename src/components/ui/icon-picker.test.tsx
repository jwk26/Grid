import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { useLocaleStore } from "@/stores/locale-store";
import { IconPicker } from "./icon-picker";

afterEach(() => {
  cleanup();
  useLocaleStore.setState({ language: "en" });
});

function draw(value = "Cells") {
  const onChoose = vi.fn();
  const view = render(<IconPicker aria-label="Icon" onChoose={onChoose} value={value} />);
  const foot = () => view.container.querySelector("[data-slot=icon-picker-foot] > span")?.textContent;
  const cell = (name: string) => screen.getByRole("radio", { name });
  const stops = () => screen.getAllByRole("radio").filter((radio) => radio.tabIndex === 0).map((radio) => radio.getAttribute("aria-label"));
  const press = (...keys: string[]) => keys.forEach((key) => fireEvent.keyDown(document.activeElement!, { key }));
  const at = () => document.activeElement?.getAttribute("aria-label");
  return { onChoose, foot, cell, stops, press, at };
}

describe("IconPicker", () => {
  it("offers the default and the 37, the chosen one marked, with one Tab stop on it", () => {
    const { cell, stops, foot } = draw("Star");
    expect(screen.getAllByRole("radio")).toHaveLength(38);
    expect(screen.getAllByRole("radio", { checked: true })).toEqual([cell("Star")]);
    expect(cell("Star")).toHaveAttribute("data-checked");
    expect(stops()).toEqual(["Star"]);
    expect(foot()).toBe("Star");
  });

  it.each(["Palette", "", "constructor"])("marks Folder for %j, which has no drawing, and choosing it gives Folder", (value) => {
    const { cell, stops, onChoose } = draw(value);
    expect(screen.getAllByRole("radio", { checked: true })).toEqual([cell("Folder")]);
    expect(stops()).toEqual(["Folder"]);
    fireEvent.click(cell("Folder"));
    expect(onChoose).toHaveBeenCalledWith("Folder");
  });

  // Rows of eight: Default … Heart; Dumbbell …; the last holds six, Cutlery … Trees.
  it.each([
    ["Cells", "ArrowLeft", "Default"],
    ["Cells", "ArrowUp", "Default"],
    ["Cells", "ArrowRight", "Briefcase"],
    ["Cells", "ArrowDown", "Heart"],
    ["Home", "ArrowRight", "Heart"],
    ["Heart", "ArrowLeft", "House"],
    ["Heart", "ArrowUp", "Default"],
    ["Home", "ArrowUp", "House"],
    ["Key", "ArrowDown", "Clothes"],
    ["Sprout", "ArrowDown", "Trees"],
    ["PenLine", "ArrowDown", "Trees"],
    ["PawPrint", "ArrowDown", "Trees"],
    ["Utensils", "ArrowDown", "Cutlery"],
    ["Trees", "ArrowDown", "Trees"],
    ["Languages", "ArrowDown", "Languages"],
    ["Trees", "ArrowRight", "Trees"],
    ["Star", "Home", "Default"],
    ["Star", "End", "Trees"],
  ])("from %s, %s goes to %s", (from, key, to) => {
    const { press, at, onChoose, foot, stops, cell } = draw(from);
    act(() => screen.getByRole("radio", { checked: true }).focus());
    press(key);
    expect(at()).toBe(to);
    expect(foot()).toBe(to);
    expect(stops()).toEqual([to]);
    expect(onChoose).not.toHaveBeenCalled();
    expect(cell(to)).toHaveFocus();
  });

  it("gives the stop back to the chosen one once the focus has left", () => {
    const { press, stops, foot } = draw("Star");
    act(() => screen.getByRole("radio", { checked: true }).focus());
    press("Home");
    act(() => (document.activeElement as HTMLElement).blur());
    expect(stops()).toEqual(["Star"]);
    expect(foot()).toBe("Star");
  });

  it("chooses by a click, and drops a held Enter or Space, not a held arrow", () => {
    const { cell, onChoose } = draw();
    act(() => cell("Car").focus());
    expect(fireEvent.keyDown(cell("Car"), { key: "Enter", repeat: true })).toBe(false);
    expect(fireEvent.keyDown(cell("Car"), { key: " ", repeat: true })).toBe(false);
    // The browser makes the click of a first press.
    expect(fireEvent.keyDown(cell("Car"), { key: "Enter" })).toBe(true);
    fireEvent.click(cell("Car"));
    expect(onChoose.mock.calls).toEqual([["Car"]]);
    fireEvent.keyDown(cell("Car"), { key: "ArrowRight", repeat: true });
    expect(cell("Plane")).toHaveFocus();
  });

  it("leaves keys with a modifier to the browser", () => {
    const { cell } = draw();
    act(() => cell("Car").focus());
    expect(fireEvent.keyDown(cell("Car"), { key: "ArrowLeft", metaKey: true })).toBe(true);
    expect(cell("Car")).toHaveFocus();
  });

  it("names in its foot what moved last, the pointer or the focus", () => {
    const { cell, foot, press } = draw();
    act(() => cell("Default").focus());
    fireEvent.pointerMove(cell("Gift"));
    expect(foot()).toBe("Gift");
    press("ArrowRight");
    expect(foot()).toBe("Briefcase");
    fireEvent.pointerMove(cell("Key"));
    expect(foot()).toBe("Key");
    // The focus comes while the pointer rests on another; then the pointer moves within the cell it is on.
    act(() => cell("Star").focus());
    expect(foot()).toBe("Star");
    fireEvent.pointerMove(cell("Key"));
    expect(foot()).toBe("Key");
    fireEvent.pointerLeave(screen.getByRole("radiogroup", { name: "Icon" }));
    expect(foot()).toBe("Star");
  });

  it("speaks Korean in a redrawn screen", () => {
    useLocaleStore.setState({ language: "ko" });
    render(
      <RedrawnScreen>
        <IconPicker aria-label="아이콘" onChoose={() => {}} value="PenTool" />
      </RedrawnScreen>,
    );
    expect(screen.getByRole("radio", { checked: true })).toHaveAccessibleName("펜");
    expect(screen.getByRole("radio", { name: "기본" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "폴더" })).toBeInTheDocument();
  });
});
