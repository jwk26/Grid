import "@testing-library/jest-dom/vitest";
import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { ProjectIcon } from "@/components/icons/project-icons";
import { PROJECT_COLORS } from "@/lib/constants/color-palette";
import type { LauncherItem } from "@/lib/utils/launcher-results";
import { ItemIcon } from "./launcher-row";

afterEach(cleanup);

const project = (more: Partial<LauncherItem>) => ({ kind: "node", id: "n", title: "", path: [], parentId: null, mtime: 1, ...more }) as LauncherItem;
const tile = (more: Partial<LauncherItem>) => render(<ItemIcon {...project(more)} />).container.querySelector('[data-slot="row-tile"]')!;
const drawing = (name: string) => render(<ProjectIcon name={name} />).container.querySelector("svg")!.innerHTML;

describe("a project's tile in a row", () => {
  it("holds the drawing of the stored icon, and Folder's for one without a drawing", () => {
    expect(tile({ icon: "Globe", color: PROJECT_COLORS[0] }).querySelector("svg")!.innerHTML).toBe(drawing("Globe"));
    expect(tile({ icon: "Palette", color: PROJECT_COLORS[0] }).querySelector("svg")!.innerHTML).toBe(drawing("Folder"));
    expect(tile({}).querySelector("svg")!.innerHTML).toBe(drawing("Folder"));
  });

  it.each([
    [PROJECT_COLORS[0], "1"],
    [PROJECT_COLORS[7], "8"],
    ["hsl(221, 60%, 45%)", "5"],
    [undefined, "1"],
    ["nonsense", "1"],
  ])("with the colour %s always has a number, %s", (color, number) => {
    expect(tile({ icon: "Star", color })).toHaveAttribute("data-c", number);
  });
});
