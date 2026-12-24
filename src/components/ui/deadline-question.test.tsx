import "@testing-library/jest-dom/vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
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
  const view = render(<RedrawnScreen><DeadlineQuestion open kind="node" item={at(18)} parent={{ ...at(15), title: "Clients" }} {...handlers} /></RedrawnScreen>);
  const text = screen.getByRole("alertdialog").textContent;
  expect(text).toContain("This is due after its parent project (Nov 15, 2026)");
  expect(text).toContain("This projectNov 18, 2026");
  expect(text).toContain("Clients (parent)Nov 15, 2026");
  view.rerender(<RedrawnScreen><DeadlineQuestion open={false} kind="bit" item={null} parent={null} {...handlers} /></RedrawnScreen>);
  expect(screen.getByRole("alertdialog").textContent).toBe(text);
});

it("does not read the button that moves the date as one that keeps it", () => {
  render(<RedrawnScreen><DeadlineQuestion open kind="bit" item={at(18)} parent={{ ...at(15), title: "Clients" }} {...handlers} /></RedrawnScreen>);
  fireEvent.click(screen.getByRole("button", { name: "Move parent's due date" }));
  expect(handlers.onExtend).toHaveBeenCalledOnce();
  expect(handlers.onStay).not.toHaveBeenCalled();
});
