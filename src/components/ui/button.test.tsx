import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { Button } from "./button";

afterEach(cleanup);

// Fixed `data-*` slots of the button part (DESIGN_TOKENS Visual Stage Contract "Fixed `data-*`
// slots"; Task 281). The look lives in `src/app/parts.css`, keyed by these slots.

describe("Button slots", () => {
  it.each([
    ["default", "default"],
    ["normal", "normal"],
    ["danger", "danger"],
  ] as const)("variant %s carries data-part=button and data-variant=%s", (variant, slot) => {
    render(<Button variant={variant}>Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    expect(button).toHaveAttribute("data-part", "button");
    expect(button).toHaveAttribute("data-variant", slot);
  });

  it("defaults to the default variant at the default size", () => {
    render(<Button>Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    expect(button).toHaveAttribute("data-variant", "default");
    expect(button).not.toHaveAttribute("data-small");
  });

  it.each(["sm", "xs", "icon-sm", "icon-xs"] as const)("size %s is small", (size) => {
    render(<Button size={size}>Go</Button>);
    expect(screen.getByRole("button", { name: "Go" })).toHaveAttribute("data-small", "");
  });

  it.each(["default", "icon"] as const)("size %s is not small", (size) => {
    render(<Button size={size}>Go</Button>);
    expect(screen.getByRole("button", { name: "Go" })).not.toHaveAttribute("data-small");
  });

  it.each(["icon", "icon-sm", "icon-xs"] as const)("size %s keeps data-size for the square icon button", (size) => {
    render(<Button size={size} aria-label="Go" />);
    expect(screen.getByRole("button", { name: "Go" })).toHaveAttribute("data-size", size);
  });

  it("marks disabled with data-disabled", () => {
    render(<Button disabled>Go</Button>);
    expect(screen.getByRole("button", { name: "Go" })).toHaveAttribute("data-disabled", "");
  });

  it.each([true, "true"] as const)("aria-busy %s sets data-busy", (busy) => {
    render(<Button aria-busy={busy}>Go</Button>);
    expect(screen.getByRole("button", { name: "Go" })).toHaveAttribute("data-busy", "");
  });

  it.each([false, "false", undefined] as const)("aria-busy %s leaves data-busy off", (busy) => {
    render(<Button aria-busy={busy}>Go</Button>);
    expect(screen.getByRole("button", { name: "Go" })).not.toHaveAttribute("data-busy");
  });

  it("passes forced catalog states through", () => {
    render(
      <Button data-hot="" data-focus="" data-pressed="">
        Go
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Go" });
    expect(button).toHaveAttribute("data-hot", "");
    expect(button).toHaveAttribute("data-focus", "");
    expect(button).toHaveAttribute("data-pressed", "");
  });

  it("puts no shadcn look classes on a part button, so the part stylesheet decides", () => {
    render(
      <Button variant="danger" className="w-full">
        Go
      </Button>,
    );
    const button = screen.getByRole("button", { name: "Go" });
    expect(button).toHaveClass("w-full");
    expect(button.className).not.toMatch(/\bbg-|\bh-9\b|\brounded-md\b|\btext-sm\b/);
  });

  it("keeps ghost outside the part with today's classes (redrawn later)", () => {
    render(<Button variant="ghost">Go</Button>);
    const button = screen.getByRole("button", { name: "Go" });
    expect(button).not.toHaveAttribute("data-part");
    expect(button).not.toHaveAttribute("data-variant");
    expect(button).toHaveClass("hover:bg-accent", "h-9");
  });

  it("keeps the slots when rendered asChild", () => {
    render(
      <Button asChild variant="normal" size="sm">
        <a href="#x">Go</a>
      </Button>,
    );
    const link = screen.getByRole("link", { name: "Go" });
    expect(link).toHaveAttribute("data-part", "button");
    expect(link).toHaveAttribute("data-variant", "normal");
    expect(link).toHaveAttribute("data-small", "");
  });
});
