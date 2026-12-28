import "@testing-library/jest-dom/vitest";
import { cleanup, render } from "@testing-library/react";
import { afterEach, expect, it } from "vitest";
import { NamesInText } from "./names-in-text";

afterEach(cleanup);

it("keeps what touches a name on its line, and the sentence whole", () => {
  const { container } = render(<p><NamesInText names={["초안", "디자인"]} text="'{이름}'을(를) {이름}(으)로 옮길까요?" /></p>);
  expect(container).toHaveTextContent("'초안'을(를) 디자인(으)로 옮길까요?");
  expect([...container.querySelectorAll('[data-slot="title-unbroken"]')].map((line) => line.textContent)).toEqual(["'초안'을(를)", "디자인(으)로"]);
});

it("does not say a quote between two names twice", () => {
  const { container } = render(<p><NamesInText names={["A", "B"]} text="Move '{name}' to '{name}'?" /></p>);
  expect(container.textContent).toBe("Move 'A' to 'B'?");
});
