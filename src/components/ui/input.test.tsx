import "@testing-library/jest-dom/vitest";
import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { FieldReason, Input } from "./input";
import { Textarea } from "./textarea";

afterEach(cleanup);

// Fixed `data-*` slots of the field and reason parts (DESIGN_TOKENS Visual Stage Contract; Task
// 281). The look lives in `src/app/parts.css`.

describe.each([
  ["Input", (props: Record<string, unknown>) => <Input aria-label="Name" {...props} />],
  ["Textarea", (props: Record<string, unknown>) => <Textarea aria-label="Name" {...props} />],
] as const)("%s slots", (_name, renderField) => {
  it("carries data-part=field and no look classes", () => {
    render(renderField({ className: "w-40" }));
    const field = screen.getByRole("textbox", { name: "Name" });
    expect(field).toHaveAttribute("data-part", "field");
    expect(field).toHaveClass("w-40");
    expect(field.className).not.toMatch(/\bborder\b|\brounded-md\b|\bh-9\b|placeholder:/);
  });

  it.each([true, "true"] as const)("aria-invalid %s sets data-invalid", (invalid) => {
    render(renderField({ "aria-invalid": invalid }));
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveAttribute("data-invalid", "");
  });

  it.each([false, "false", undefined] as const)("aria-invalid %s leaves data-invalid off", (invalid) => {
    render(renderField({ "aria-invalid": invalid }));
    expect(screen.getByRole("textbox", { name: "Name" })).not.toHaveAttribute("data-invalid");
  });

  it("marks disabled with data-disabled", () => {
    render(renderField({ disabled: true }));
    expect(screen.getByRole("textbox", { name: "Name" })).toHaveAttribute("data-disabled", "");
  });
});

describe("FieldReason", () => {
  it("carries data-part=reason and keeps its id for aria-describedby", () => {
    render(<FieldReason id="why">Title is required</FieldReason>);
    const reason = screen.getByText("Title is required");
    expect(reason).toHaveAttribute("data-part", "reason");
    expect(reason).toHaveAttribute("id", "why");
    expect(reason).not.toHaveAttribute("data-invalid");
  });

  it("marks an error reason with data-invalid", () => {
    render(<FieldReason invalid>Title is required</FieldReason>);
    expect(screen.getByText("Title is required")).toHaveAttribute("data-invalid", "");
  });
});
