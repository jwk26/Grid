import { describe, expect, it } from "vitest";
import { calendarPlace } from "./date-picker-place";

const at = (width: number, height: number, bottom: number) => calendarPlace({ top: bottom - 28, bottom, right: 0 }, { top: 0, bottom: 0, right: width / 2 + 260 }, { width, height });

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
      calendarPlace({ top: bottom - 28, bottom, right: 0 }, { top: 0, bottom: 0, right: width / 2 + 320 }, { width, height });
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
});
