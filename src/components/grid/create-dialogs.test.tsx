import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { StrictMode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { CreateOutcome, CreateRequest } from "@/hooks/use-create-item";
import { resetAppForUserChange, takeHomeReturn } from "@/lib/auth/user-change";
import { baseEntities } from "@/lib/db/boundary-cases";
import { WriteOfflineError, WriteRejectedError } from "@/lib/db/write-errors";
import { useQuickCaptureStore, type CreateDialogRequest } from "@/stores/quick-capture-store";
import type { Node } from "@/types";
import { CreateDialogs } from "./create-dialogs";

// The one host of the create dialogs with the real dialogs; the pages that ask are tested beside them.

const page = vi.hoisted(() => ({ path: "/", search: "" }));
const routed = vi.hoisted(() => ({ current: { status: "pending", node: null } as { status: string; node: unknown } }));
const nodes = vi.hoisted(() => ({ list: [] as unknown[] }));
const createItem = vi.hoisted(() => vi.fn());
const refusal = vi.hoisted(() => ({ reportLateCreateRefusal: vi.fn(), showCreateFailed: vi.fn() }));
vi.mock("next/navigation", () => ({ usePathname: () => page.path, useSearchParams: () => new URLSearchParams(page.search) }));
vi.mock("@/hooks/use-node", async (original) => ({
  ...(await original<object>()),
  useRoutedNode: (id: string) => (id === "" ? { status: "missing", node: null } : routed.current),
}));
vi.mock("@/hooks/use-calendar-data", () => ({ useCalendarData: () => ({ nodes: nodes.list }) }));
vi.mock("@/hooks/use-breadcrumb-chain", () => ({ useBreadcrumbChain: () => [] }));
vi.mock("@/hooks/use-create-item", () => ({ useCreateItem: () => createItem }));
vi.mock("@/lib/feedback/create-refusal", async (original) => ({ ...(await original<object>()), ...refusal }));

const work: Node = { ...baseEntities.node, id: "work", title: "Work", level: 1 };
const ui = <StrictMode><CreateDialogs /></StrictMode>;
let view: ReturnType<typeof render>;
const ask = (request: CreateDialogRequest) => act(() => useQuickCaptureStore.getState().openCreateDialog(request));
const again = () => view.rerender(<StrictMode><CreateDialogs /></StrictMode>);
const dialog = () => screen.queryByRole("dialog");
const title = () => screen.getByLabelText<HTMLInputElement>("Title");
const settle = (run: () => void) =>
  act(async () => {
    run();
    for (let tick = 0; tick < 10; tick += 1) await Promise.resolve();
  });
const requests = () => createItem.mock.calls.map(([request]) => request as CreateRequest);
const home: CreateDialogRequest = { kind: "node", parentId: null, level: 0 };

beforeEach(() => {
  Object.assign(page, { path: "/trash", search: "" });
  routed.current = { status: "found", node: work };
  nodes.list = [work];
  createItem.mockResolvedValue({ outcome: "created", id: "x", cell: { x: 0, y: 0 } } satisfies CreateOutcome);
  view = render(ui);
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  useQuickCaptureStore.setState({ activeOverlay: null, createDialog: null });
});

describe("asked for by the launcher", () => {
  const closeWith = async (opener: Element | null) => {
    ask({ ...home, opener });
    fireEvent.keyDown(title(), { key: "Escape" });
    await waitFor(() => expect(dialog()).toBeNull());
  };

  it("gives the focus to what had it before the launcher, or to the task window under it", async () => {
    const card = document.createElement("button");
    const task = document.createElement("div");
    task.tabIndex = -1;
    task.setAttribute("data-app-role", "task-window");
    document.body.append(card);
    await closeWith(card);
    await waitFor(() => expect(card).toHaveFocus());
    card.remove();
    document.body.append(task);
    await closeWith(null);
    await waitFor(() => expect(task).toHaveFocus());
    task.remove();
  });
});

describe("what a request fills in", () => {
  it("opens over a page with no dialogs of its own, with the title, and creates once", async () => {
    ask({ ...home, title: "여행" });
    expect(title()).toHaveValue("여행");
    await settle(() => fireEvent.submit(title().form!));
    expect(requests()).toMatchObject([{ kind: "node", title: "여행", parentId: null }]);
    expect(dialog()).toBeNull();
    expect(useQuickCaptureStore.getState().createDialog).toBeNull();
  });

  it("gives a task with its parent filled in the dialog of that Grid, deadline field included", async () => {
    ask({ kind: "bit", parentId: "work", title: "우유" });
    expect(screen.getByText("Deadline")).toBeInTheDocument();
    expect(screen.queryByText("Browse root nodes")).toBeNull();
    expect(screen.getByText("Add a new bit to Work. It takes the first empty cell from the middle.")).toBeInTheDocument();
    await settle(() => fireEvent.submit(title().form!));
    expect(requests()).toMatchObject([{ kind: "bit", title: "우유", parentId: "work" }]);
  });

  it("asks for a parent otherwise, with no deadline field, the default chosen", () => {
    ask({ kind: "bit", parentId: "ask", defaultParentId: "work" });
    expect(screen.getByText("Add a new bit. It takes the first empty cell from the middle.")).toBeInTheDocument();
    expect(screen.queryByText("Deadline")).toBeNull();
    expect(screen.getByRole("button", { name: "Change" })).toBeInTheDocument();
  });

  it("keeps the default parent when the Nodes came only after the page was drawn", () => {
    nodes.list = [];
    again();
    nodes.list = [work];
    again();
    ask({ kind: "bit", parentId: "ask", defaultParentId: "work" });
    expect(screen.getByRole("button", { name: "Change" })).toBeInTheDocument();
  });

  it("takes a task title of 200 characters and a project title of 100", () => {
    ask({ kind: "bit", parentId: "work" });
    expect(title()).toHaveAttribute("maxlength", "200");
    ask(home);
    expect(title()).toHaveAttribute("maxlength", "100");
  });

  it("starts empty for a second request like the first", () => {
    ask(home);
    fireEvent.change(title(), { target: { value: "typed" } });
    ask(home);
    expect(title()).toHaveValue("");
  });
});

describe("closing without creating", () => {
  it.each([
    ["another page is shown", () => (page.path = "/")],
    ["a task window under it goes", () => (page.search = "")],
  ])("closes when %s, and stays closed on the way back", (_label, change) => {
    page.search = "bit=b";
    again();
    ask(home);
    expect(dialog()).not.toBeNull();
    const before = { ...page };
    change();
    again();
    expect(dialog()).toBeNull();
    Object.assign(page, before);
    again();
    expect(dialog()).toBeNull();
    expect(createItem).not.toHaveBeenCalled();
  });

  it.each([
    ["is missing", { status: "missing", node: null }],
    ["is in Trash", { status: "found", node: { ...work, deletedAt: 1 } }],
    ["is archived", { status: "found", node: { ...work, archivedAt: 1 } }],
  ])("closes when the Node it would create in %s", (_label, state) => {
    ask({ kind: "node", parentId: "work", level: 2 });
    expect(dialog()).not.toBeNull();
    routed.current = state;
    again();
    expect(dialog()).toBeNull();
  });

  it("stays open while that Node is still being read", () => {
    routed.current = { status: "pending", node: null };
    ask({ kind: "node", parentId: "work", level: 2 });
    expect(dialog()).not.toBeNull();
  });

  it("does not come back when the app was replaced meanwhile, nor for another user", () => {
    ask({ ...home, title: "old account" });
    view.unmount();
    view = render(ui);
    expect(dialog()).toBeNull();
    ask({ ...home, title: "old account" });
    act(() => {
      useQuickCaptureStore.getState().setActiveOverlay("scratch");
      resetAppForUserChange();
    });
    takeHomeReturn();
    expect(dialog()).toBeNull();
    expect(useQuickCaptureStore.getState().activeOverlay).toBeNull();
  });
});

describe("a refusal", () => {
  const refuse = (outcome: CreateOutcome) => createItem.mockResolvedValue(outcome);
  const send = async () => {
    ask({ kind: "bit", parentId: "work", title: "우유" });
    await settle(() => fireEvent.submit(title().form!));
  };

  it.each<[string, CreateOutcome, string]>([
    ["a full Grid", { outcome: "full", place: "Work" }, "“Work” has no empty cell. Move or delete an item to make room."],
    ["a Node that is gone", { outcome: "no-target" }, "Unable to find parent node."],
    ["a refused write", { outcome: "refused", place: "Work", error: new WriteRejectedError("x", { code: "parent_inactive" }) }, "Couldn't create “우유”. “Work” can't hold it."],
  ])("of %s shows its line and keeps the title", async (_label, outcome, line) => {
    refuse(outcome);
    await send();
    expect(screen.getByRole("alert")).toHaveTextContent(line);
    expect(title()).toHaveValue("우유");
    expect(refusal.reportLateCreateRefusal).not.toHaveBeenCalled();
  });

  it("offline keeps the dialog with no line, and it can be sent again", async () => {
    refuse({ outcome: "refused", place: "Work", error: new WriteOfflineError() });
    await send();
    expect(screen.getByRole("alert")).toBeEmptyDOMElement();
    await settle(() => fireEvent.submit(title().form!));
    expect(createItem).toHaveBeenCalledTimes(2);
  });

  it("is not sent again by an Enter that is still held", async () => {
    ask({ ...home, title: "여행" });
    const press = (repeat: boolean) => fireEvent.keyDown(title(), { key: "Enter", repeat });
    // `false`: the browser's own submit is cancelled.
    expect(press(false)).toBe(true);
    expect(press(true)).toBe(false);
    expect(fireEvent.keyDown(screen.getByRole("button", { name: "Create Node" }), { key: "Enter", repeat: true })).toBe(false);
  });

  it("does not follow into the next dialog", async () => {
    refuse({ outcome: "no-target" });
    await send();
    ask(home);
    expect(screen.getByRole("alert")).toBeEmptyDOMElement();
  });

  it.each<[string, CreateOutcome, keyof typeof refusal]>([
    ["refused", { outcome: "refused", place: null, error: new Error("x") }, "reportLateCreateRefusal"],
    ["full", { outcome: "full", place: null }, "showCreateFailed"],
  ])("that comes after the page changed is told in a toast (%s)", async (_label, outcome, told) => {
    let answer = (_: CreateOutcome) => {};
    createItem.mockReturnValue(new Promise<CreateOutcome>((resolve) => (answer = resolve)));
    ask({ ...home, title: "여행" });
    await settle(() => fireEvent.submit(title().form!));
    page.path = "/";
    again();
    await settle(() => answer(outcome));
    expect(refusal[told]).toHaveBeenCalledOnce();
  });
});
