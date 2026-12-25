import { describe, expect, it } from "vitest";
import {
  motionDistance,
  motionDuration,
  motionScale,
  motionSpring,
} from "./motion-language";

describe("motion language", () => {
  it("has no scale for a card under the pointer or in a drag", () => {
    expect(Object.keys(motionScale).filter((name) => name.startsWith("node"))).toEqual([]);
  });

  it("keeps shared durations and springs named for domain recipes", () => {
    expect(motionDuration.affordance).toBe(0.15);
    expect(motionDuration.theme).toBe(0.3);
    expect(motionDistance.sink).toBe(8);
    expect(motionDistance.itemExitY).toBe(8);
    expect(motionSpring.creation.type).toBe("spring");
  });
});
