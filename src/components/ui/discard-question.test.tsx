import "@testing-library/jest-dom/vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, expect, it, vi } from "vitest";
import { DiscardQuestion } from "./discard-question";

const onStay = vi.fn();
const onDiscard = vi.fn();
const onGone = vi.fn();
const words = { title: "이 아이디어를 버릴까요?", body: "적은 내용은 사라져요", stay: "취소", discard: "지우기" };
const show = (open = true) => <DiscardQuestion {...words} onDiscard={onDiscard} onGone={onGone} onStay={onStay} open={open} />;

beforeEach(() => vi.clearAllMocks());

it("asks in its caller's words, with the focus on the button that keeps the text", () => {
  render(show());
  const question = screen.getByRole("alertdialog", { name: words.title });
  expect(question).toHaveAccessibleDescription(words.body);
  expect(screen.getByRole("button", { name: "취소" })).toHaveFocus();
});

it("tells each answer, `Esc` as the first button does", () => {
  render(show());
  fireEvent.click(screen.getByRole("button", { name: "취소" }));
  fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
  expect(onStay).toHaveBeenCalledTimes(2);
  expect(onDiscard).not.toHaveBeenCalled();
  fireEvent.click(screen.getByRole("button", { name: "지우기" }));
  expect(onDiscard).toHaveBeenCalledOnce();
  expect(onStay).toHaveBeenCalledTimes(2);
});

it("leaves the focus to its caller once it is gone", async () => {
  const { rerender } = render(show());
  rerender(show(false));
  await vi.waitFor(() => expect(onGone).toHaveBeenCalledOnce());
});

it.each([["취소", onStay], ["지우기", onDiscard]])("the second press of a double click on %s reaches nothing behind it", (name, told) => {
  const { rerender } = render(show());
  fireEvent.click(screen.getByRole("button", { name }), { clientX: 50, clientY: 50, detail: 1 });
  expect(told).toHaveBeenCalledOnce();
  rerender(show(false));
  const behind = vi.fn();
  document.body.addEventListener("pointerdown", behind);
  fireEvent.pointerDown(document.body, { clientX: 51, clientY: 50, button: 0 });
  expect(behind).not.toHaveBeenCalled();
  fireEvent.click(document.body, { detail: 2 });
  fireEvent.pointerDown(document.body, { clientX: 200, clientY: 50, button: 0 });
  expect(behind).toHaveBeenCalledOnce();
  document.body.removeEventListener("pointerdown", behind);
});

it.each(["Enter", " ", "Escape"])("the key that answered goes no further while it is held (%s)", (key) => {
  render(show());
  fireEvent.keyDown(screen.getByRole("button", { name: "취소" }), { key });
  const behind = vi.fn();
  document.body.addEventListener("keydown", behind);
  fireEvent.keyDown(document.body, { key, repeat: true });
  expect(behind).not.toHaveBeenCalled();
  fireEvent.keyUp(document.body, { key });
  fireEvent.keyDown(document.body, { key });
  expect(behind).toHaveBeenCalledOnce();
  document.body.removeEventListener("keydown", behind);
});
