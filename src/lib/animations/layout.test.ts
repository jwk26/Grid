import { describe, expect, it } from "vitest";
import * as layoutAnimations from "./layout";

describe("layout animations", () => {
  it("does not expose obsolete sidebar width variants", () => {
    expect(layoutAnimations).not.toHaveProperty("sidebarVariants");
  });
});
