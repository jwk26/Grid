import "@testing-library/jest-dom/vitest";
import { render, screen } from "@testing-library/react";
import { expect, it } from "vitest";
import { ReasonLine } from "./reason-line";

it("is announced, named for its field, and its icon says nothing", () => {
  render(<ReasonLine id="why">저장하지 못했어요. 다시 시도해 주세요.</ReasonLine>);
  const line = screen.getByRole("alert");
  expect(line).toHaveTextContent("저장하지 못했어요. 다시 시도해 주세요.");
  expect(line).toHaveAttribute("id", "why");
  expect(line).toHaveAttribute("data-tone", "fail");
  expect(line.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
});
