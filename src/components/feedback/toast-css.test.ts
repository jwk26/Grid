import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

const css = readFileSync(join(process.cwd(), "src/app/globals.css"), "utf8");
const parts = readFileSync(join(process.cwd(), "src/app/parts.css"), "utf8");
const providers = readFileSync(join(process.cwd(), "src/app/providers.tsx"), "utf8");

function rule(source: string, selectorPart: string): string {
  const start = source.indexOf(selectorPart);
  expect(start, `selector ${selectorPart}`).toBeGreaterThanOrEqual(0);
  return source.slice(start, source.indexOf("}", start));
}

// From Task 282 the toast is the toast part (look in parts.css) inside sonner's stack (globals.css).
describe("toast stylesheet (DP-FB-01; the ink toast of Task 279 Q4 A; the toast part of Task 282)", () => {
  it("draws every toast as the ink toast with the toast tokens", () => {
    const block = rule(parts, '[data-surface="toast"] {');

    expect(block).toContain("background-color: hsl(var(--toast-surface))");
    expect(block).toContain("color: hsl(var(--toast-foreground))");
    expect(block).toContain("border: 1px solid hsl(var(--toast-border))");
    expect(block).toContain("border-radius: var(--toast-radius)");
    expect(block).toContain("box-shadow: var(--toast-shadow)");
    expect(block).toContain("max-width: var(--toast-max-width)");
    expect(block).toContain("padding: var(--toast-padding)");
    expect(css).toContain("--toast-surface: var(--foreground);");
    expect(css).toContain("--toast-foreground: var(--background);");
  });

  it("sets the app font on the part itself, since sonner's stack carries a system font", () => {
    expect(rule(parts, '[data-surface="toast"] {')).toContain("font-family: var(--theme-font)");
  });

  it("shows the kind only in the icon colour, from the on-ink status tokens", () => {
    expect(rule(parts, '[data-surface="toast"] [data-toast-icon] {')).toContain("hsl(var(--status-warning-on-ink))");
    const lime = rule(parts, '[data-surface="toast"] [data-toast-icon]:is([data-toast-icon="check"], [data-toast-icon="trash"])');
    expect(lime).toContain('[data-surface="toast"] [data-part="loading"]');
    expect(lime).toContain("hsl(var(--status-success-on-ink))");
    expect(rule(parts, '[data-surface="toast"][data-tone="fail"] [data-toast-icon] {')).toContain("hsl(var(--status-error-on-ink))");
  });

  it("rings the close part in the inverse focus colour on the ink surface", () => {
    expect(rule(parts, '[data-surface="toast"] [data-part="close"]:is(:focus-visible, [data-focus]) {')).toContain(
      "outline: var(--focus-ring-width) solid hsl(var(--focus-ring-inverse))",
    );
  });

  it("draws the action lime with the inverse ring, not the ink button of the page", () => {
    const button = rule(parts, '[data-surface="toast"] [data-part="button"] {');
    expect(button).toContain("background-color: hsl(var(--toast-action-bg))");
    expect(rule(parts, '[data-surface="toast"] [data-part="button"]:is(:focus-visible, [data-focus]) {')).toContain(
      "hsl(var(--focus-ring-inverse))",
    );
    expect(parts.indexOf('[data-surface="toast"] [data-part="button"] {')).toBeGreaterThan(
      parts.indexOf('[data-part="button"][data-variant="default"] {'),
    );
  });

  it("keeps the line timer still and full under reduced motion, and visible in forced colours", () => {
    const line = parts.slice(parts.indexOf("── Line timer"));
    expect(rule(line, "@media (prefers-reduced-motion: reduce)")).toContain("animation: none");
    expect(rule(line, "@media (forced-colors: active)")).toContain("background-color: CanvasText");
  });

  it("gives a folded stack the front toast's width", () => {
    expect(rule(css, '.toast-stack[data-sonner-toaster]:not(:has([data-expanded="true"])) {')).toContain("width: max-content");
    expect(rule(css, '[data-expanded="false"][data-front="true"] {')).toContain("position: relative");
    const back = rule(css, '[data-sonner-toast][data-expanded="false"][data-front="false"] {');
    expect(back).toContain("right: 0");
    expect(back).toContain("background-color: hsl(var(--toast-surface))");
  });

  it("declares the default theme's toast place", () => {
    expect(css).toContain("--toast-place: top-left;");
  });

  it("keeps the dialog's close look off the toast's close", () => {
    expect(parts).not.toMatch(/^\s*\[data-surface\] \[data-part="close"\]/m);
  });

  it("hides the back toasts' content in a folded stack and clips them to the front toast's height", () => {
    expect(rule(css, '[data-expanded="false"][data-front="false"] [data-surface="toast"] > * {')).toContain("opacity: 0");
    expect(rule(css, '[data-sonner-toast][data-expanded="false"][data-front="false"] {')).toContain("overflow: hidden");
  });

  it("rings a focused toast with the parts' outline", () => {
    const block = rule(css, ".toast-stack[data-sonner-toaster] [data-sonner-toast]:focus-visible {");
    expect(block).toContain("outline: var(--focus-ring-width) solid hsl(var(--ring))");
    expect(block).toContain("box-shadow: none");
  });

  it("leaves no rule for sonner's own styled toast and no hidden-theme toast rule", () => {
    expect(css).not.toContain('[data-styled="true"]');
    expect(css).not.toMatch(/data-color-theme="[a-z-]+"\][^{]*toast/);
  });

  it("takes the pointer over an open modal layer, and still not during a drag", () => {
    const stack = ".toast-stack[data-sonner-toaster] {";
    expect(rule(css, stack)).toContain("pointer-events: auto");
    expect(css.indexOf(stack)).toBeLessThan(css.indexOf(".toast-stack-dragging[data-sonner-toaster] {"));
  });

  it("makes the stack translucent and pointer-transparent during a drag", () => {
    const block = rule(css, ".toast-stack-dragging[data-sonner-toaster] {");

    expect(block).toContain("opacity: 0.5");
    expect(block).toContain("pointer-events: none");
  });

  it("keeps the toast stack block before the colour theme blocks", () => {
    expect(css.indexOf(".toast-stack-dragging")).toBeLessThan(
      css.indexOf("/* ── Color Theme Overrides (Batch 2) ── */"),
    );
  });

  it("does not use sonner's rich colours", () => {
    expect(providers).not.toContain("richColors");
  });
});
