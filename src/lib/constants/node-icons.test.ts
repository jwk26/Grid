import { describe, expect, it, vi } from "vitest";
import { getRandomIcon, NODE_ICON_MAP, NODE_ICON_NAMES, PROJECT_ICON_NAMES } from "./node-icons";

const expectedNewIcons = [
  "Anchor",
  "Award",
  "Battery",
  "Bookmark",
  "Brain",
  "Building2",
  "Calculator",
  "Clapperboard",
  "Cloud",
  "Compass",
  "CreditCard",
  "Crown",
  "Diamond",
  "Flame",
  "Gift",
  "GraduationCap",
  "Hammer",
  "Key",
  "Lightbulb",
  "Map",
  "MessageSquare",
  "Mic",
  "Moon",
  "Rocket",
  "Wallet",
] as const;

describe("NODE_ICON_MAP", () => {
  it("includes the requested expanded icon catalog in alphabetical order", () => {
    expect(NODE_ICON_NAMES).toEqual([...NODE_ICON_NAMES].toSorted((left, right) => left.localeCompare(right)));

    for (const iconName of expectedNewIcons) {
      expect(NODE_ICON_NAMES).toContain(iconName);
      expect(NODE_ICON_MAP[iconName]).toBeDefined();
    }
  });
});

const newInPhase64 = ["Baby", "Bike", "Languages", "PawPrint", "PenLine", "Shirt", "Sprout", "Trees", "Utensils"];

describe("PROJECT_ICON_NAMES", () => {
  it("is the default, then the 37 in the DECISION's order", () => {
    expect(PROJECT_ICON_NAMES).toHaveLength(38);
    expect(new Set(PROJECT_ICON_NAMES).size).toBe(38);
    expect(PROJECT_ICON_NAMES.slice(0, 7)).toEqual(["Cells", "Briefcase", "Users", "Code", "PenTool", "Rocket", "Target"]);
    expect(PROJECT_ICON_NAMES.slice(-9)).toEqual(["Sprout", "PenLine", "PawPrint", "Utensils", "Languages", "Bike", "Baby", "Shirt", "Trees"]);
  });

  it("has a Lucide icon for every name, which the cards draw", () => {
    for (const name of PROJECT_ICON_NAMES) expect(NODE_ICON_MAP[name], name).toBeDefined();
  });

  it("leaves today's pickers as they were", () => {
    expect(NODE_ICON_NAMES).toHaveLength(66);
    for (const name of newInPhase64) expect(NODE_ICON_NAMES).not.toContain(name);
  });
});

describe("getRandomIcon", () => {
  it("takes only a name that the dialog shows and that has a drawing", () => {
    const random = vi.spyOn(Math, "random");
    const given = new Set<string>();
    for (let i = 0; i < 1000; i++) {
      random.mockReturnValue(i / 1000);
      given.add(getRandomIcon());
    }
    random.mockRestore();
    expect(given.size).toBe(29);
    for (const name of given) {
      expect(NODE_ICON_NAMES).toContain(name);
      expect(PROJECT_ICON_NAMES).toContain(name);
    }
  });
});
