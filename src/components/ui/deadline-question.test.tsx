import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { useLocaleStore } from "@/stores/locale-store";
import { DeadlineQuestion } from "./deadline-question";

// The dialog without its motion keeps drawn after it closed, as it is while it fades out.
vi.mock("@/components/ui/alert-dialog", async (original) => {
  const parts = await original<typeof import("./alert-dialog")>();
  return { ...parts, AlertDialog: (props: object) => <parts.AlertDialog {...props} open /> };
});
afterEach(cleanup);

const at = (date: number) => ({ deadline: new Date(2026, 10, date).getTime(), deadlineAllDay: true });
const handlers = { onStay: vi.fn(), onExtend: vi.fn() };

it("draws its last names and dates while it closes (Phase 60 mi-24)", () => {
  useLocaleStore.setState({ language: "en" });
  const view = render(<RedrawnScreen><DeadlineQuestion open kind="node" title="Icons" item={at(18)} parent={{ ...at(15), title: "Clients" }} {...handlers} /></RedrawnScreen>);
  const text = screen.getByRole("alertdialog").textContent;
  expect(text).toContain("The project 'Icons' is due after its parent project 'Clients'.");
  expect(text).toContain("IconsNov 18, 2026");
  expect(text).toContain("ClientsNov 15, 2026 → Nov 18, 2026");
  view.rerender(<RedrawnScreen><DeadlineQuestion open={false} kind="bit" title="" item={null} parent={null} {...handlers} /></RedrawnScreen>);
  expect(screen.getByRole("alertdialog").textContent).toBe(text);
});

it("does not read the button that moves the date as one that keeps it", () => {
  render(<RedrawnScreen><DeadlineQuestion open kind="bit" title="Copy" item={at(18)} parent={{ ...at(15), title: "Clients" }} {...handlers} /></RedrawnScreen>);
  fireEvent.click(screen.getByRole("button", { name: "Adjust both" }));
  expect(handlers.onExtend).toHaveBeenCalledOnce();
  expect(handlers.onStay).not.toHaveBeenCalled();
});

it("names an item without a title as a new one, and on the same day only the time that changes", () => {
  useLocaleStore.setState({ language: "ko" });
  const time = (hour: number) => ({ deadline: new Date(2026, 10, 15, hour).getTime(), deadlineAllDay: false });
  const show = (kind: "node" | "bit", item: { deadline: number; deadlineAllDay: boolean }) => {
    cleanup();
    render(<RedrawnScreen><DeadlineQuestion open kind={kind} title="  " item={item} parent={{ ...time(10), title: "사이트 개편" }} {...handlers} /></RedrawnScreen>);
    return screen.getByRole("alertdialog").textContent;
  };
  expect(show("bit", time(23))).toContain("새 할 일의 마감일이 상위 프로젝트 '사이트 개편'보다 늦어요.");
  expect(show("bit", time(23))).toContain("2026년 11월 15일 오전 10:00 → 오후 11:00");
  expect(show("node", at(15))).toContain("새 프로젝트의 마감일이 상위 프로젝트 '사이트 개편'보다 늦어요.");
  expect(show("node", at(15))).toContain("오전 10:00 → 종일");
  expect(screen.getByText("2026년 11월 15일 오전 10:00").tagName).toBe("S");
});

it("gives the focus back to 취소 when it asks again in place, and only then", () => {
  const show = (date: number) => <RedrawnScreen><DeadlineQuestion open kind="bit" title="Copy" item={at(date)} parent={{ ...at(15), title: "Clients" }} {...handlers} /></RedrawnScreen>;
  useLocaleStore.setState({ language: "ko" });
  const { rerender } = render(show(18));
  const [stay, extend] = [screen.getByRole("button", { name: "취소" }), screen.getByRole("button", { name: "함께 조정" })];
  expect(stay).toHaveFocus();
  act(() => extend.focus());
  rerender(show(18));
  expect(extend).toHaveFocus();
  rerender(show(25));
  expect(stay).toHaveFocus();
});

it("says what each of the two is, with its name", () => {
  const show = (kind: "node" | "bit" | "step") => {
    cleanup();
    render(<RedrawnScreen><DeadlineQuestion open kind={kind} title="짐 싸기" item={at(18)} parent={{ ...at(15), title: "이사" }} {...handlers} /></RedrawnScreen>);
    return [...screen.getByRole("alertdialog").querySelectorAll("p")].map((line) => line.textContent);
  };
  useLocaleStore.setState({ language: "ko" });
  const extend = "상위 프로젝트 '이사'의 마감일도 함께 조정할까요?";
  expect(show("bit")).toEqual(["할 일 '짐 싸기'의 마감일이 상위 프로젝트 '이사'보다 늦어요.", extend]);
  expect(show("node")).toEqual(["하위 프로젝트 '짐 싸기'의 마감일이 상위 프로젝트 '이사'보다 늦어요.", extend]);
  expect(show("step")).toEqual(["단계 '짐 싸기'의 날짜가 할 일 '이사'의 마감일보다 늦어요.", "할 일 '이사'의 마감일도 함께 조정할까요?"]);
});
