import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import type { Node } from "@/types";

// The path's deadline with the real row, small windows and question (SPEC Breadcrumb reveal and Home button).

const useNodeMock = vi.hoisted(() => vi.fn());
const updateNode = vi.hoisted(() => vi.fn(async () => undefined));
const conflicts = vi.hoisted(() => vi.fn(async (): Promise<{ id: string }[]> => []));
const saveDeadlineLeft = vi.hoisted(() => vi.fn(async () => undefined));
vi.mock("@/hooks/use-node", () => ({ useNode: useNodeMock }));
vi.mock("@/hooks/use-node-actions", () => ({ useNodeActions: () => ({ updateNode, getChildDeadlineConflicts: conflicts, saveDeadlineLeft }) }));

const { BreadcrumbDeadline } = await import("./breadcrumb-deadline");

const at = (hour: number) => new Date(2027, 0, 20, hour).getTime();
const node = (over: Partial<Node> = {}) => ({ ...baseEntities.node, id: "n1", deadline: at(15), deadlineAllDay: false, ...over }) as Node;
const page = () => (
  <>
    <button data-grid-stop="t1" tabIndex={0} type="button">card</button>
    <BreadcrumbDeadline nodeId="n1" />
  </>
);
const wait = (ms: number) => act(() => new Promise<void>((done) => setTimeout(done, ms)));
const press = (target: Element) => {
  fireEvent.pointerDown(target);
  fireEvent.pointerUp(target);
  fireEvent.click(target);
};
const chip = () => screen.getByRole("button", { name: /^Due/, hidden: true });
const open = async (name: RegExp) => {
  chip().focus();
  fireEvent.click(chip());
  fireEvent.click(screen.getByRole("button", { name }));
  await wait(0);
};

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  useNodeMock.mockReturnValue(node());
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  conflicts.mockResolvedValue([]);
  vi.unstubAllGlobals();
});

describe("the path's deadline with its real row", () => {
  it("takes a date and then a time with the chip pressed once", async () => {
    render(page());
    await open(/^Jan 20/);
    press(screen.getByRole("menuitemradio", { name: /^Tomorrow/ }));
    await wait(0);
    expect(updateNode).toHaveBeenCalledOnce();
    fireEvent.click(screen.getByRole("button", { name: "3:00 PM" }));
    press(screen.getByRole("menuitemradio", { name: "6:00 PM" }));
    await wait(0);
    expect(updateNode.mock.calls).toMatchObject([["n1", { deadlineAllDay: false }], ["n1", { deadline: at(18), deadlineAllDay: false }]]);
  });

  it("writes a typed time only once the press that closed its small window is over", async () => {
    render(page());
    await open(/^3:00 PM/);
    fireEvent.change(screen.getByLabelText("Hour"), { target: { value: "9" } });
    fireEvent.pointerDown(document.body);
    await wait(0);
    expect(updateNode).not.toHaveBeenCalled();
    fireEvent.pointerUp(document.body);
    fireEvent.click(document.body);
    await wait(80);
    expect(updateNode.mock.calls).toEqual([["n1", { deadline: at(9), deadlineAllDay: false }]]);
  });

  it("gives the focus to the chip after its question, and to the Grid when the deadline is cleared", async () => {
    conflicts.mockResolvedValue([{ id: "b1" }]);
    const { rerender } = render(page());
    await open(/^Jan 20/);
    press(screen.getByRole("menuitemradio", { name: /^Today/ }));
    await wait(50);
    fireEvent.click(screen.getByRole("button", { name: "Cancel change" }));
    await wait(50);
    expect(chip()).toHaveFocus();
    fireEvent.click(chip());
    press(screen.getByRole("button", { name: "Clear due date" }));
    useNodeMock.mockReturnValue(node({ deadline: null }));
    rerender(page());
    await wait(50);
    expect(updateNode.mock.calls).toEqual([["n1", { deadline: null, deadlineAllDay: false }]]);
    expect(screen.getByRole("button", { name: "card" })).toHaveFocus();
  });
});
