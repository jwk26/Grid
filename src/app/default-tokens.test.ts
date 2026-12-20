import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Task 279: the wiring of the default theme's values that no component test reads.
const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
const layout = readFileSync(join(process.cwd(), "src/app/layout.tsx"), "utf8");

function block(selectorStart: string): string {
  const start = css.indexOf(selectorStart);
  expect(start, selectorStart).toBeGreaterThanOrEqual(0);
  return css.slice(start, css.indexOf("}", start));
}

describe("default theme wiring (Task 279)", () => {
  it("bridges the page colour as the full colour it is", () => {
    expect(css).toContain("--color-page-bg: var(--page-bg);");
    expect(css).toContain("--page-bg: #f4f3ee;");
  });

  it("sets Latin in Hanken Grotesk and Korean in Pretendard at 96 % for body and theme text", () => {
    expect(css).toContain('--font-sans: var(--font-hanken), "Pretendard Variable 96"');
    expect(css).toContain('--theme-font: var(--font-hanken), "Pretendard Variable 96"');
    expect(layout).toContain('import "./fonts/pretendard-96.css";');
    expect(layout).toContain('variable: "--font-hanken"');
  });

  it("breaks Korean by word and wraps a run with no break point without shrinking slots", () => {
    const body = block("  body {\n    background-color: var(--page-bg);");
    expect(body).toContain("word-break: keep-all;");
    expect(body).toContain("overflow-wrap: break-word;");
  });

  it("keeps the depth shades of the Grid background (SPEC depth signal)", () => {
    expect(css).toContain("--grid-bg-l0: 50 21.4% 94.5%;");
    expect(css).toContain("--grid-bg-l3: 48.8 21.6% 85.5%;");
  });
});

describe("stage 3 contrast fixes (Task 279, token rule 6)", () => {
  it("keeps the priority label colours at 4.8:1 on their tints", () => {
    expect(css).toContain("--priority-high: 0 84% 45.5%;");
    expect(css).toContain("--priority-mid: 45 93% 28.5%;");
    expect(css).toContain("--priority-low: 217 91% 49%;");
  });

  it("draws the Inbox pool ages in the full secondary grey and its field placeholder in the placeholder role", () => {
    expect(css).toContain("--triage-pool-current-row-meta: var(--triage-pool-row-time-color, hsl(var(--muted-foreground)));");
    expect(css).toContain("color: var(--triage-pool-field-placeholder, hsl(var(--placeholder-fg)));");
  });
});
