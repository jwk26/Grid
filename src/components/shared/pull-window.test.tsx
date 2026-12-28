import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import type { PullRow } from "@/lib/utils/pull-deadlines";
import { PullWindow, type PullRequest } from "./pull-window";

const at = (day: number) => ({ deadline: new Date(2027, 0, day).getTime(), deadlineAllDay: true });
const row = (id: string, above: string | null, depth: number, over: Partial<PullRow> = {}): PullRow => ({
  id, title: id, table: "bits", look: null, depth, above, parentId: "p", from: at(22), to: at(16), ...over,
});
const ROWS = [row("a", null, 0), row("a1", "a", 1, { table: "chunks" }), row("S", null, 0, { table: "nodes", look: { icon: "Box", color: "" } }), row("s1", "S", 1), row("s2", "s1", 2, { table: "chunks" })];
const request = (rows = ROWS): PullRequest => ({ kind: "project", title: "이사", before: at(27), due: at(16), rows });
const answers = { onTogether: vi.fn(), onAlone: vi.fn(), onGiveUp: vi.fn() };
const page = (asked: PullRequest | null) => <RedrawnScreen><PullWindow {...answers} request={asked} /></RedrawnScreen>;
const box = (name: string | RegExp) => screen.getByRole("checkbox", { name });
const checked = () => screen.getAllByRole("checkbox").map((one) => one.getAttribute("aria-checked"));
const together = () => screen.getByRole("button", { name: "함께 조정" });
const ids = (call: number) => (answers.onTogether.mock.calls[call][0] as PullRow[]).map(({ id }) => id);
/** The answering keys do nothing until the window can have been seen. */
const seen = () => act(async () => vi.advanceTimersByTimeAsync(500));
let isLong = false;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  vi.spyOn(HTMLElement.prototype, "scrollHeight", "get").mockImplementation(() => (isLong ? 500 : 100));
  vi.spyOn(HTMLElement.prototype, "clientHeight", "get").mockReturnValue(100);
});
afterEach(async () => {
  await seen();
  cleanup();
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.clearAllMocks();
  vi.unstubAllGlobals();
  isLong = false;
});

describe("the pulling window", () => {
  it("opens with everything checked and the focus on 함께 조정, which sends every row once", async () => {
    render(page(request()));
    expect(together()).toHaveFocus();
    expect(checked()).toEqual(Array(5).fill("true"));
    expect(screen.queryByText("모두")).toBeNull();
    fireEvent.click(together());
    expect(ids(0)).toEqual(["a", "a1", "S", "s1", "s2"]);
  });

  it("takes no answering key in its first half second, and a held one never", async () => {
    render(page(request()));
    expect(fireEvent.keyDown(together(), { key: "Enter" })).toBe(false);
    await seen();
    expect(fireEvent.keyDown(together(), { key: "Enter", repeat: true })).toBe(false);
    expect(fireEvent.keyDown(together(), { key: "Enter" })).toBe(true);
  });

  it("unchecks what is inside a row with it, down to the last level, and gives each its own check back", () => {
    render(page(request()));
    fireEvent.click(box(/^s1/));
    expect(checked()).toEqual(["true", "true", "true", "false", "false"]);
    fireEvent.click(box(/^S /));
    expect(checked()).toEqual(["true", "true", "false", "false", "false"]);
    expect(box(/^s1/)).toBeDisabled();
    expect(box(/^S /)).toHaveTextContent("1월 22일 그대로");
    fireEvent.click(box(/^S /));
    expect(checked()).toEqual(["true", "true", "true", "false", "false"]);
    fireEvent.click(together());
    expect(ids(0)).toEqual(["a", "a1", "S"]);
  });

  it("answers with `Enter` on a row, and with nothing checked neither by key nor by button", async () => {
    render(page(request([ROWS[0], ROWS[1]])));
    await seen();
    fireEvent.keyDown(box(/^a /), { key: "Enter" });
    expect(ids(0)).toEqual(["a", "a1"]);
    fireEvent.click(box(/^a /));
    expect(box(/^a /)).toHaveFocus();
    expect(together()).toBeDisabled();
    expect(fireEvent.keyDown(box(/^a /), { key: "Enter" })).toBe(false);
    expect(answers.onTogether).toHaveBeenCalledOnce();
  });

  it("has 모두 over a list that scrolls, in three states", () => {
    isLong = true;
    render(page(request()));
    const all = () => box(/^모두/);
    expect(all()).toHaveAttribute("aria-checked", "true");
    expect(all()).toHaveTextContent("5개 가운데 5개");
    fireEvent.click(box(/^a1/));
    expect(all()).toHaveAttribute("aria-checked", "mixed");
    expect(all()).toHaveTextContent("5개 가운데 4개");
    fireEvent.click(all());
    expect(all()).toHaveAttribute("aria-checked", "true");
    fireEvent.click(all());
    expect(checked()).toEqual(Array(6).fill("false"));
    expect(together()).toBeDisabled();
    // Every one was unchecked by itself: checked again, a row brings nothing inside it along.
    fireEvent.click(box(/^a /));
    expect(checked().slice(1, 3)).toEqual(["true", "false"]);
  });

  it("holds back no fast press on a row, but the second press of a double click on an answer", () => {
    render(page(request()));
    const heard = vi.fn();
    document.body.addEventListener("pointerdown", heard);
    fireEvent.click(box(/^a /), { detail: 1 });
    fireEvent.pointerDown(box(/^a /));
    expect(heard).toHaveBeenCalledTimes(1);
    fireEvent.click(together(), { detail: 1 });
    fireEvent.pointerDown(document.body);
    expect(heard).toHaveBeenCalledTimes(1);
    fireEvent.click(window, { detail: 1 });
    document.body.removeEventListener("pointerdown", heard);
  });

  it("gives up by `×` and by `Esc`, and by no press outside", async () => {
    render(page(request()));
    await seen();
    fireEvent.click(screen.getByRole("button", { name: "마감일 바꾸기 그만두기" }));
    fireEvent.keyDown(together(), { key: "Escape" });
    expect(answers.onGiveUp).toHaveBeenCalledTimes(2);
    fireEvent.pointerDown(document.querySelector('[data-slot="alert-dialog-overlay"]')!);
    expect(answers.onGiveUp).toHaveBeenCalledTimes(2);
  });

  it("begins anew with everything checked for the next question", () => {
    const view = render(page(request()));
    fireEvent.click(box(/^a /));
    view.rerender(page(request()));
    expect(checked()).toEqual(Array(5).fill("true"));
    expect(together()).toHaveFocus();
  });
});
