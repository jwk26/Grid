import { describe, expect, it } from "vitest";
import { smallWindowPlace, type SmallWindow } from "./date-picker-place";

const at = (width: number, height: number, bottom: number, what: SmallWindow = "calendar") => smallWindowPlace(what, { top: bottom - 28, bottom }, { right: width / 2 + 260 }, { width, height });

describe("where the calendar opens", () => {
  it("is under its button while there is room", () => {
    expect(at(1920, 960, 460)).toMatchObject({ isBeside: false, isCompact: false });
    // A month of six weeks fits too.
    expect(at(1920, 960, 632)).toMatchObject({ isBeside: false, isCompact: false });
    expect(at(1920, 960, 633).isBeside).toBe(true);
  });
  it("is beside the window otherwise, smaller where the side or the window is small", () => {
    expect(at(1280, 720, 431)).toMatchObject({ isBeside: true, isCompact: false });
    expect(at(1024, 640, 422)).toMatchObject({ isBeside: true, isCompact: true });
    expect(at(1024, 768, 500)).toMatchObject({ isBeside: true, isCompact: true });
    expect(at(1280, 640, 422)).toMatchObject({ isBeside: true, isCompact: true });
  });
  it("is a small one under the button of a wide window that leaves no room beside it", () => {
    const task = (width: number, height: number, bottom: number) =>
      smallWindowPlace("calendar", { top: bottom - 28, bottom }, { right: width / 2 + 320 }, { width, height });
    expect(task(1024, 640, 360)).toMatchObject({ isBeside: false, isCompact: true });
    expect(task(1024, 640, 300)).toMatchObject({ isBeside: false, isCompact: false });
    expect(task(1280, 640, 360)).toMatchObject({ isBeside: true });
  });
  it("is level with the button there, as long as a month of six weeks fits", () => {
    expect(at(1024, 640, 422).top).toBe(297);
    expect(at(1280, 720, 431).top).toBe(280);
    expect(at(1280, 720, 600).top).toBe(720 - 8 - 312);
    expect(at(1280, 300, 100).top).toBe(8);
  });
  it("goes by the height and the width of the list and of the time's window too", () => {
    for (const [what, height] of [["list", 205], ["time", 250]] as const) {
      const lowest = 640 - 16 - height;
      expect(at(1024, 640, lowest, what)).toMatchObject({ isBeside: false, isCompact: false, maxHeight: null });
      expect(at(1024, 640, lowest + 1, what)).toMatchObject({ isBeside: true, isCompact: true });
    }
    // A list that fits under its button, whose calendar does not.
    expect(at(1280, 720, 431, "list").isBeside).toBe(false);
    expect(at(1280, 720, 431, "calendar").isBeside).toBe(true);
  });
  it("scrolls inside rather than lie over the title, where there is no room at all", () => {
    const task = (bottom: number, what: SmallWindow) => smallWindowPlace(what, { top: bottom - 28, bottom }, { right: 832 }, { width: 1024, height: 640 });
    expect(task(420, "list")).toMatchObject({ isBeside: false, isCompact: true, maxHeight: null });
    expect(task(480, "list")).toMatchObject({ isBeside: false, isCompact: true, maxHeight: 144 });
    expect(task(420, "calendar")).toMatchObject({ isBeside: false, isCompact: true, maxHeight: 204 });
    // The time's is narrow enough to stand beside the window there.
    expect(task(480, "time")).toMatchObject({ isBeside: true });
  });
});
