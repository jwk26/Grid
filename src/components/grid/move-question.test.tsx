import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { useLocaleStore } from "@/stores/locale-store";
import { MoveQuestions } from "./move-question";

// Without its motion the dialog keeps drawn after it closed, as it is while it fades out.
vi.mock("@/components/ui/alert-dialog", async (original) => {
  const parts = await original<typeof import("@/components/ui/alert-dialog")>();
  return { ...parts, AlertDialog: ({ open, ...props }: { open: boolean }) => <parts.AlertDialog {...props} open={open || kept.on} /> };
});
const kept = vi.hoisted(() => ({ on: false }));
const on = { onMove: vi.fn(), onStay: vi.fn(), onExtend: vi.fn(), onGone: vi.fn() };
const move = (title: string, place: string | null, type: "node" | "bit" = "bit") => ({ card: { id: "x", type }, title, into: { id: place && "p", title: place } });

beforeEach(() => {
  vi.clearAllMocks();
  kept.on = false;
  useLocaleStore.setState({ language: "ko" });
});
afterEach(cleanup);

it.each([
  ["ko", "bit", "사이트맵 정리", "디자인", "할 일 '사이트맵 정리'를 프로젝트 '디자인'으로 옮길까요?"],
  ["ko", "node", "법무", "회사", "프로젝트 '법무'를 프로젝트 '회사'로 옮길까요?"],
  ["ko", "node", "법무", null, "프로젝트 '법무'를 홈으로 옮길까요?"],
  ["en", "bit", "Sitemap", "Design", "Move the task 'Sitemap' to the project 'Design'?"],
  ["en", "node", "Legal", "Office", "Move the project 'Legal' to the project 'Office'?"],
  ["en", "node", "Legal", null, "Move the project 'Legal' to Home?"],
] as const)("asks in the device language by kinds and names: %s, %s, %s", (language, type, title, place, text) => {
  useLocaleStore.setState({ language });
  render(<MoveQuestions {...on} late={null} move={move(title, place, type)} />);
  expect(screen.getByRole("alertdialog")).toHaveAccessibleName(text);
});

it("has the focus on 취소 at each opening, and answers by what was pressed", () => {
  const { rerender } = render(<MoveQuestions {...on} late={null} move={move("가", "나")} />);
  const stay = screen.getByRole("button", { name: "취소" });
  expect(stay).toHaveFocus();
  fireEvent.click(screen.getByRole("button", { name: "이동" }));
  expect([on.onMove.mock.calls.length, on.onStay.mock.calls.length]).toEqual([1, 0]);
  kept.on = true;
  rerender(<MoveQuestions {...on} late={null} move={null} />);
  // Its words stay while it closes.
  expect(screen.getAllByRole("alertdialog", { hidden: true })[0]).toHaveTextContent("할 일 '가'를 프로젝트 '나'로 옮길까요?");
});

it("asks about the deadline of a late task by both names", () => {
  const due = (date: number) => ({ deadline: new Date(2026, 10, date).getTime(), deadlineAllDay: true });
  render(<MoveQuestions {...on} late={{ id: "x", title: "접근성 점검", into: { id: "p", title: "사이트 개편" }, item: due(18), parent: { title: "사이트 개편", ...due(15) } }} move={null} />);
  expect(screen.getByRole("alertdialog")).toHaveTextContent("할 일 '접근성 점검'의 마감일이 상위 프로젝트 '사이트 개편'보다 늦어요.");
  fireEvent.click(screen.getByRole("button", { name: "함께 조정" }));
  expect(on.onExtend).toHaveBeenCalledOnce();
});
