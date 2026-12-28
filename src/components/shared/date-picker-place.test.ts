import { describe, expect, it } from "vitest";
import { heldInList, smallWindowPlace, type SmallWindow } from "./date-picker-place";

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

describe("where a step's small window opens", () => {
  /** The task window at 1024×640, its list from 200 down. */
  const step = (bottom: number, what: SmallWindow = "calendar") => smallWindowPlace(what, { top: bottom - 24, bottom }, { right: 832 }, { width: 1024, height: 640 }, 200);
  it("is under its button, then above it, with nothing over the head", () => {
    expect(step(300)).toMatchObject({ isAbove: false, isCompact: false, maxHeight: null });
    expect(step(372)).toMatchObject({ isAbove: false, isCompact: true, maxHeight: null });
    expect(step(492)).toMatchObject({ isAbove: true, isCompact: true, maxHeight: null });
    expect(step(552)).toMatchObject({ isAbove: true, isCompact: false, maxHeight: null });
  });
  it("scrolls inside on the side with more room in the middle", () => {
    expect(step(400)).toMatchObject({ isAbove: false, isCompact: true, maxHeight: 224 });
    expect(step(460)).toMatchObject({ isAbove: true, isCompact: true, maxHeight: 220 });
  });
  it("is beside the window where there is room for it", () => {
    expect(step(600, "time")).toMatchObject({ isBeside: true, isAbove: false });
  });
});

describe("a step's small window as the list scrolls", () => {
  const list = { top: 200, bottom: 600 };
  const held = (top: number, isAbove: boolean) => heldInList({ top, bottom: top + 24 }, list, { isAbove, height: 252 }, 640);
  it("follows its button, but neither over the head nor off the screen", () => {
    expect(held(250, false)).toBe(250);
    expect(held(100, false)).toBe(200);
    expect(held(500, false)).toBe(640 - 252 - 16 - 24);
    expect(held(500, true)).toBe(500);
    expect(held(300, true)).toBe(200 + 252 + 16);
    expect(held(900, true)).toBe(576);
  });
});
