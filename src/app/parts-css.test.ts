import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// Task 281: the part stylesheet (`parts.css`) is keyed by the fixed slots and reads only role tokens.
const parts = readFileSync(join(process.cwd(), "src/app/parts.css"), "utf8");
const globals = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");

/** Every rule of the stylesheet as [selector, body], comments removed, inside `@layer components`. */
function rules(css: string): [string, string][] {
  const body = css.replace(/\/\*[\s\S]*?\*\//g, "");
  const inner = body.slice(body.indexOf("@layer components {") + "@layer components {".length);
  const out: [string, string][] = [];
  const re = /([^{}]+)\{([^{}]*)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(inner))) out.push([m[1].trim(), m[2]]);
  return out;
}

const all = rules(parts);

describe("part stylesheet (Task 281)", () => {
  it("is imported by globals.css and sits in the components layer, below callers' utilities", () => {
    expect(globals).toMatch(/^@import "\.\/parts\.css";$/m);
    expect(parts).toContain("@layer components {");
    expect(all.length).toBeGreaterThan(10);
  });

  it("selects parts only by their fixed slots", () => {
    for (const [selector] of all) {
      // The date picker's day cell and deadline pieces have no part name in the vocabulary (Task 282), nor
      // have the project icon and the picker around the glyphs (Task 301), the two cards (Tasks 311 and 312), nor what the create window is made of
      // (Tasks 303 and 304), nor the scroll, line and icons of the rail (Task 324), the theme window (Task 329), nor the signals of a drag (Task 313) and the task window (Task 315); the colour number stands alone.
      expect(selector, selector).toMatch(/\[data-(part|surface|c)=|\[data-slot="(calendar-day|calendar-nav|deadline-pill|suggestion-(rows|note)|project-icon|project-chip|project-card(-face|-drawing)?|icon-picker(-grid|-foot)?|icon-button|choice-group|deadline-chip|deadline-clear|popover-content|drag-[a-z]+|(item|title|parent|task|step|pull|sidebar|theme)-[a-z-]+)"\]|\[data-sidebar-(zone|key)/);
      expect(selector, selector).not.toMatch(/\.[a-z][\w-]*/i);
      expect(selector, selector).not.toContain("data-color-theme");
    }
  });

  it("gives each mark of the rail its own ground", () => {
    for (const mark of ['[data-urgency="near"]', '[data-urgency="soon"]', '[data-urgency="overdue"]', "[data-s]", '[data-s="warn"]']) {
      const rule = all.filter(([selector]) => selector.trim() === `[data-part="signal"]${mark}`).map(([, body]) => body).join();
      expect(rule, mark).toContain("background-color");
    }
  });

  it("reads colours, sizes and type from tokens, not literal colours", () => {
    for (const [selector, body] of all) {
      expect(body, selector).not.toMatch(/#[0-9a-f]{3,8}\b|rgba?\(/i);
      for (const decl of body.split(";").map((d) => d.trim()).filter(Boolean)) {
        const [prop] = decl.split(":");
        if (/^(color|background-color|border-color|font-size|line-height|font-weight|border-radius|height|min-height|padding|gap|width|max-width|box-shadow|letter-spacing)$/.test(prop.trim())) {
          // The line timer takes the colour of the text where it sits, and forced-colours
          // mode takes system colours (Task 285): neither is a literal colour.
          expect(decl, `${selector} ${decl}`).toMatch(/var\(--|: (currentColor|CanvasText|GrayText|Highlight|HighlightText)$|^height: auto$|^(padding|min-height): 0$|^(max-)?width: (100%|max-content)$|^height: 100%$/);
        }
      }
    }
  });

  it("colours a chosen priority alike in the task window and in the create window, before forced colours", () => {
    for (const priority of ["high", "mid", "low"]) {
      const at = all.findIndex(([selector]) => selector.trim() === `:is([data-slot="task-priority"], [data-part="radio"][data-checked])[data-priority="${priority}"]`);
      expect(all[at]?.[1]).toContain(`var(--priority-${priority}-bg)`);
      const forced = all.findIndex(([selector, body]) => selector.includes('[data-part="radio"]') && body.includes("Highlight"));
      expect(forced).toBeGreaterThan(at);
    }
  });

  it("changes only colours, shadow and outline in hover, focus and pressed rules", () => {
    const stateRules = all.filter(([selector]) => /:hover|\[data-hot\]|:focus-visible|\[data-focus\]|:active|\[data-pressed\]/.test(selector));
    expect(stateRules.length).toBeGreaterThan(5);
    for (const [selector, body] of stateRules) {
      expect(body, selector).not.toMatch(/(^|[;\s])(width|height|padding[\w-]*|margin[\w-]*|border-width|border(?!-color)[\w-]*-width|font[\w-]*|line-height|gap)\s*:/);
    }
  });

  it("draws a card's … over a hot card and under the revealed breadcrumb (SPEC Layering)", () => {
    const more = Number(all.find(([selector]) => selector.trim() === '[data-part="more"]')?.[1].match(/z-index: (\d+)/)?.[1]);
    const sidebar = readFileSync(join(process.cwd(), "src/components/layout/sidebar-rail.tsx"), "utf8");
    const breadcrumb = Number(sidebar.match(/<aside className="[^"]*z-\[(\d+)\]/)?.[1]);
    const hot = Number(all.find(([selector]) => selector.trim() === '[data-slot="project-card"]:is([data-hot], [data-dragging])')?.[1].match(/z-index: (\d+)/)?.[1]);
    expect(more).toBeGreaterThan(hot);
    expect(more).toBeLessThan(breadcrumb);
  });

  it("keeps the disc of the page in view under the pointer", () => {
    const hover = all.filter(([selector]) => selector.includes("data-sidebar-key") && selector.includes(":hover"));
    expect(hover).toHaveLength(1);
    expect(hover[0][0]).toContain(':not([data-dim], [data-pressed], [aria-current="page"])');
  });

  it("draws no edge around an open entry, the drawer's button too", () => {
    const edged = all.filter(([selector, body]) => /data-sidebar-key(="drawer")?\]/.test(selector) && body.includes("inset 0 0 0"));
    expect(edged.length).toBeGreaterThan(0);
    for (const [selector] of edged) expect(selector).toMatch(/:not\(\[data-pressed\]\)|\[data-inside\]/);
  });

  it("moves the disc of a page that has come and of an entry that is open", () => {
    const moved = all.filter(([, body]) => body.includes("sidebar-arrive"));
    expect(moved.map(([selector]) => selector.trim())).toEqual([':is([data-arriving] [data-sidebar-key][aria-current="page"], [data-sidebar-key][data-pressed])']);
  });

  it("styles each forced catalog state like its pseudo-class", () => {
    expect(parts).toMatch(/:is\(:hover, \[data-hot\]\)/);
    expect(parts).toMatch(/:is\(:focus-visible, \[data-focus\]\)/);
    expect(parts).toMatch(/:is\(:active, \[data-pressed\]\)/);
    expect(parts).toMatch(/:is\(:disabled, \[data-disabled\]\)/);
  });

  it("draws the focus ring as an offset outline, so the gap shows the surface behind (DP-VIS-01 5)", () => {
    // No resting outline: forced-colours mode would repaint a transparent one (finish review 1).
    expect(parts).not.toContain("solid transparent");
    expect(parts).toContain("outline-offset: var(--focus-ring-gap);");
    expect(parts).toContain("outline: var(--focus-ring-width) solid hsl(var(--ring));");
    for (const [selector, body] of all.filter(([sel]) => /:focus-visible/.test(sel))) expect(body, selector).not.toContain("box-shadow");
  });

  it("gives the alert the confirm shadow and padding, and each surface its title type", () => {
    expect(parts).toMatch(/\[data-surface="alert"\] \{[^}]*box-shadow: var\(--confirm-shadow\)/);
    expect(parts).toMatch(/\[data-surface="alert"\] \[data-part="title"\] \{[^}]*var\(--confirm-title-size\)/);
    expect(parts).toMatch(/\[data-surface="dialog"\]\[data-kind="account"\] \[data-part="title"\] \{[^}]*var\(--account-title-size\)/);
  });

  it("gives the board's menu width only to a menu of two rows or more (Task 282 Q4 C)", () => {
    expect(parts).toMatch(/\[data-surface="menu"\] \{[^}]*min-width: var\(--menu-width-one-row\)/);
    expect(parts).toMatch(/\[data-surface="menu"\]:has\(\[data-part="item"\] ~ \[data-part="item"\]\) \{[^}]*min-width: var\(--menu-width\)/);
  });

  it("draws a selected day of another month in the selected colours, not the dim grey (Task 282)", () => {
    const dim = parts.indexOf('[data-slot="calendar-day"][data-dim] {');
    const selected = parts.indexOf('[data-slot="calendar-day"][data-selected] {');
    expect(dim).toBeGreaterThan(0);
    expect(dim).toBeLessThan(selected);
  });

  it("keeps a loader inside a button at its host's size, and inks only a loading surface's loader (Task 282)", () => {
    expect(parts).toContain('[data-part="button"] svg:not([class*="size-"]):not([data-part="loading"] svg) {');
    expect(parts).toContain('[data-part="button"][data-small] svg:not([class*="size-"]):not([data-part="loading"] svg) {');
    expect(parts).toMatch(/\[data-kind="loading"\] \[data-part="loading"\] \{[^}]*color: hsl\(var\(--loader-color\)\)/);
    expect(parts).toMatch(/^  \[data-part="loading"\] \{[^}]*color: hsl\(var\(--muted-foreground\)\)/m);
  });

  it("hides NEW under the `…` on a project's card alone: a task's stays (user, 2026-12-28)", () => {
    const hiding = all.filter(([, body]) => body.includes("opacity: var(--new-under-more)"));
    expect(hiding).toHaveLength(1);
    expect(hiding[0][0]).toMatch(/\[data-slot="project-card"\] \[data-part="tag"\]\[data-kind="new"\]$/);
    expect(hiding[0][0]).toContain(":not([data-dragging])");
  });

  it("fills danger only inside an alert", () => {
    expect(parts).toMatch(/\[data-surface="alert"\] \[data-part="button"\]\[data-variant="danger"\] \{[^}]*background-color: hsl\(var\(--destructive\)\)/);
  });
});
