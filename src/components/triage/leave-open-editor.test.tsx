import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { useOpenIdea } from "@/hooks/use-open-idea";
import { useOpenItem } from "@/hooks/use-open-item";
import { cancelWaitingTriageDeparture, requestActiveTriageDeparture } from "@/hooks/use-triage-departure";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useTriageStore } from "@/stores/triage-store";
import type { Bit, Node } from "@/types";
import { TriageWorkspace } from "./triage-workspace";

// The whole workspace with its real panels, hooks and controllers, over a store in memory.

const push = vi.hoisted(() => vi.fn());
vi.mock("next/navigation", () => ({ useRouter: () => ({ push }), usePathname: () => "/grid/inbox" }));
const line = vi.hoisted(() => ({ isOffline: false, told: vi.fn() }));
vi.mock("@/lib/db/connection", async (original) => ({
  ...(await original<object>()),
  getConnectionMonitor: () => ({ isOffline: () => line.isOffline, getRealState: () => "normal", subscribe: () => () => {} }),
}));
vi.mock("@/lib/feedback/offline-write", () => ({
  reportOfflineWrite: line.told,
  blockedWhileOffline: () => line.isOffline && (line.told(), true),
}));

const account = vi.hoisted(() => ({
  bits: [] as Bit[],
  rows: [] as { id: string; scratchBitId: string; content: string; consumedAt: number | null }[],
  listeners: new Set<() => void>(),
}));
const inbox: Node = { ...baseEntities.node, id: "inbox", title: "Inbox", parentId: null, level: 0, systemRole: "inbox", hiddenFromGrid: true } as Node;
const store = vi.hoisted(() => ({
  saveScratchTitle: vi.fn(), saveBreakdown: vi.fn(), reconcileSaveScratchTitle: vi.fn(), reconcileSaveBreakdown: vi.fn(), addBreakdown: vi.fn(),
}));
vi.mock("@/lib/db/datastore", () => {
  const live = () => account.bits.filter((bit) => bit.deletedAt === null && bit.archivedAt === null);
  const eligibility = (id: string) => {
    const rows = account.rows.filter((row) => row.scratchBitId === id);
    const unconsumedCount = rows.filter((row) => row.consumedAt === null).length;
    const consumedCount = rows.length - unconsumedCount;
    const scratch = live().find((bit) => bit.id === id) ?? null;
    return { eligible: consumedCount > 0 && unconsumedCount === 0, scratch, consumedCount, unconsumedCount, stagedCandidateCount: 0 };
  };
  const reads = {
    getActiveGridContents: async () => ({ nodes: [], bits: [] }),
    getAllActiveBits: async () => live(),
    getAllActiveNodes: async () => [inbox],
    getAllScratchBreakdowns: async () => account.rows,
    getAllStagedCandidates: async () => [],
    getStagedCandidates: async () => [],
    getArchivedItems: async () => ({ nodes: [], bits: account.bits.filter((bit) => bit.archivedAt !== null) }),
    getTrashedItems: async () => ({ nodes: [], bits: account.bits.filter((bit) => bit.deletedAt !== null) }),
    getBit: async (id: string) => account.bits.find((bit) => bit.id === id),
    getBits: async () => account.bits,
    getBitsForNode: async () => account.bits,
    getNode: async (id: string) => (id === "inbox" ? inbox : undefined),
    getScratchArchiveEligibility: async (id: string) => eligibility(id),
    getScratchBreakdowns: async (id: string) => account.rows.filter((row) => row.scratchBitId === id),
  };
  const all = Object.assign(store, reads);
  return {
    getDataStore: async () => all,
    liveRead: (read: (from: typeof all) => Promise<unknown>) => ({
      subscribe: ({ next }: { next: (value: unknown) => void }) => {
        let isOn = true;
        const emit = () => void read(all).then((value) => isOn && next(value));
        account.listeners.add(emit);
        emit();
        return { unsubscribe: () => { isOn = false; account.listeners.delete(emit); } };
      },
    }),
  };
});

const idea = (id: string, title: string, createdAt: number): Bit => ({ ...baseEntities.bit, id, title, createdAt, parentId: "inbox", icon: "sparkles" }) as Bit;
const row = (id: string, scratchBitId: string, content: string, consumedAt: number | null = null) =>
  ({ ...baseEntities.scratchBreakdown, id, scratchBitId, content, consumedAt, version: 1, order: 0, createdAt: 1 });

const settle = () => act(async () => void (await new Promise((done) => setTimeout(done))));
const role = (name: string) => document.querySelector<HTMLElement>(`[data-triage-role="${name}"]`);
const field = () => role("inline-editor-field") as HTMLInputElement | null;
const pool = (name: string) => screen.getByRole("button", { name });

/** A real press on a button: it takes the focus on the way down, then the click. */
async function press(target: HTMLElement) {
  act(() => target.focus());
  fireEvent.click(target);
  await settle();
}

async function openWorkspace() {
  render(<TriageWorkspace node={inbox} />);
  await settle();
  await settle();
}

async function openEditor(kind: "title" | "row") {
  await press(kind === "title" ? role("context-edit-control")! : document.querySelector<HTMLElement>('[data-triage-role="breakdown-row-action"][title="Edit"]')!);
  expect(field()).toHaveFocus();
}

beforeEach(() => {
  vi.stubGlobal("ResizeObserver", class { observe() {} unobserve() {} disconnect() {} });
  window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
  account.bits = [idea("first", "Plan the release", 3), idea("done", "Collect feedback", 2)];
  account.rows = [row("r1", "first", "Write the outline"), row("r2", "done", "Ask the team", 5)];
  useTriageStore.setState({ selectedScratchId: "first", scratchPoolExpanded: true, externalScratchRemoval: null });
  useQuickCaptureStore.setState({ activeOverlay: null, createDialog: null });
  window.history.replaceState(null, "", "/grid/inbox");
  line.isOffline = false;
});
afterEach(() => {
  cleanup();
  vi.resetAllMocks();
  document.querySelectorAll("[data-test-outside]").forEach((element) => element.remove());
  account.listeners.clear();
});

describe("an idea opened after an editor was left emptied", () => {
  it.each(["title", "row"] as const)("does not take the %s editor's state with it (Phase 64 MI-1)", async (kind) => {
    await openWorkspace();
    await openEditor(kind);
    fireEvent.change(field()!, { target: { value: "" } });
    // Not by a press, which closes the editor first: whatever changes the idea under an open editor.
    act(() => useTriageStore.getState().selectScratch("done"));
    await settle();
    expect(field()).toBeNull();
    // Complete: every row of it was placed.
    expect(role("archive-completion-reopen")).not.toBeNull();
  });
});

type Command = { operationId: string; title?: string; content?: string };
type Answer = "applied" | "conflict" | "rejected" | "error";
/** What the server answers to a save of either kind, when `go()` is called. */
function serverAnswers(status: Answer) {
  let go = () => {};
  const send = (command: Command) =>
    new Promise((resolve, reject) => {
      go = () => {
        if (status === "error") return reject(new Error("no answer"));
        const theirs = status === "conflict";
        const scratch = { ...account.bits[0], title: theirs ? "Theirs" : command.title, version: 2 };
        const breakdown = { ...account.rows[0], content: theirs ? "Theirs" : command.content, version: 2 };
        resolve({ operationId: command.operationId, status, scratch: status === "rejected" ? null : scratch, breakdown: status === "rejected" ? null : breakdown });
      };
    });
  store.saveScratchTitle.mockImplementation(send);
  store.saveBreakdown.mockImplementation(send);
  return async () => {
    go();
    await settle();
  };
}
const sends = () => store.saveScratchTitle.mock.calls.length + store.saveBreakdown.mock.calls.length;
const phase = () => document.querySelector<HTMLElement>("[data-triage-editor-state]")?.dataset.triageEditorState ?? "closed";
const type = (value: string) => fireEvent.change(field()!, { target: { value } });

/** The theme button takes the focus and leaves the editor open and unsaved (SPEC Architecture Decision 17). */
function focusOutside() {
  const button = document.createElement("button");
  button.dataset.presentationToggle = "";
  button.dataset.testOutside = "";
  document.body.append(button);
  act(() => button.focus());
  expect(field()).not.toBeNull();
  expect(sends()).toBe(0);
}

type Way = { go: () => Promise<unknown>; isThere: () => boolean };
const selected = () => useTriageStore.getState().selectedScratchId;
const act2 = async (run: () => Promise<unknown>) => {
  let went: unknown;
  await act(async () => void (went = await run()));
  await settle();
  return went;
};
const ways: Record<string, () => Way> = {
  "another idea": () => ({ go: () => press(pool("Collect feedback")), isThere: () => selected() === "done" }),
  "an idea by a toast or the launcher": () => {
    const { result } = renderHook(() => useOpenIdea());
    return { go: () => act2(() => result.current("done")), isThere: () => selected() === "done" };
  },
  "a project by a toast or the launcher": () => {
    const { result } = renderHook(() => useOpenItem());
    return { go: () => act2(() => result.current({ kind: "node", id: "n1", parentId: null })), isThere: () => push.mock.calls.length === 1 };
  },
  "the sidebar": () => ({
    go: () => act2(async () => requestActiveTriageDeparture({ id: "/trash", kind: "route", perform: () => push("/trash") })),
    isThere: () => push.mock.calls.length === 1,
  }),
};
const cases = Object.keys(ways).flatMap((way) => ["inside", "outside"].map((focus) => [way, focus] as const));

describe.each(cases)("leaving an open editor by %s, the focus %s it", (name, focus) => {
  async function start(kind: "title" | "row" = "title") {
    await openWorkspace();
    await openEditor(kind);
    return ways[name]();
  }
  const place = () => {
    if (focus === "outside") focusOutside();
  };

  it.each(["title", "row"] as const)("saves a typed %s, and goes on by itself once it is saved", async (kind) => {
    const answer = serverAnswers("applied");
    const way = await start(kind);
    type("Written");
    place();
    await way.go();
    expect(sends()).toBe(1);
    expect(way.isThere()).toBe(false);
    expect(await screen.findByRole("button", { name: "Stay here" })).toBeInTheDocument();
    await answer();
    expect(way.isThere()).toBe(true);
    expect(sends()).toBe(1);
  });

  it("goes at once with an unchanged text, and with one emptied to spaces", async () => {
    for (const text of ["Plan the release", "  "]) {
      const way = await start();
      type(text);
      place();
      await way.go();
      expect(way.isThere()).toBe(true);
      expect(sends()).toBe(0);
      cleanup();
      push.mockReset();
      useTriageStore.setState({ selectedScratchId: "first" });
    }
  });

  it("stays offline with the text, told once a press", async () => {
    const way = await start();
    type("Written");
    place();
    line.isOffline = true;
    await way.go();
    expect(way.isThere()).toBe(false);
    expect(field()).toHaveValue("Written");
    expect(line.told).toHaveBeenCalledOnce();
    expect(sends()).toBe(0);
  });

  it.each(["conflict", "rejected"] as const)("stays at a %s with the text, now and at the next press", async (status) => {
    const answer = serverAnswers(status);
    const way = await start();
    type("Written");
    place();
    await way.go();
    await answer();
    expect(phase()).toBe(status === "conflict" ? "conflict" : "invalidated");
    act(() => (document.activeElement as HTMLElement | null)?.blur());
    await way.go();
    expect(way.isThere()).toBe(false);
    expect(sends()).toBe(1);
    if (status === "conflict") {
      expect(field()).toHaveValue("Written");
      expect(field()).toHaveFocus();
    } else {
      expect(role("inline-editor-protected-draft")).toHaveTextContent("Written");
      expect(document.activeElement).toHaveTextContent("Copy draft");
    }
  });

  it("stays while an outcome is unknown, and its Check again goes nowhere; not applied, the next press sends it again", async () => {
    const answer = serverAnswers("error");
    const way = await start();
    type("Written");
    place();
    await way.go();
    await answer();
    expect(phase()).toBe("unknown");
    await way.go();
    expect(way.isThere()).toBe(false);
    store.reconcileSaveScratchTitle.mockImplementation(async ({ operationId }: Command) => ({ operationId, status: "not_applied", scratch: null }));
    await press(screen.getByRole("button", { name: "Check again" }));
    expect(phase()).toBe("not-applied");
    expect(way.isThere()).toBe(false);
    const again = serverAnswers("applied");
    await way.go();
    expect(sends()).toBe(2);
    await again();
    expect(way.isThere()).toBe(true);
  });

  it("asks about an Add draft only after the save", async () => {
    const answer = serverAnswers("applied");
    await openWorkspace();
    await press(role("breakdown-add-entry") ?? screen.getByRole("button", { name: "Add a note..." }));
    fireEvent.change(role("breakdown-add-field") ?? document.activeElement!, { target: { value: "A draft" } });
    await openEditor("title");
    const way = ways[name]();
    type("Written");
    place();
    await way.go();
    expect(role("breakdown-departure-sheet")).toBeNull();
    await answer();
    expect(role("breakdown-departure-sheet")).not.toBeNull();
    expect(way.isThere()).toBe(false);
    await press(role("breakdown-departure-discard")!);
    expect(way.isThere()).toBe(true);
  });
});

describe("a way out that waits for the save", () => {
  async function waiting(status: Answer = "applied") {
    const answer = serverAnswers(status);
    await openWorkspace();
    await openEditor("title");
    type("Written");
    focusOutside();
    await ways["another idea"]().go();
    expect(phase()).toBe("saving");
    // It comes with the loader, so that it does not flash at a fast save.
    expect(screen.queryByRole("button", { name: "Stay here" })).not.toBeInTheDocument();
    return answer;
  }

  it("is cancelled by Stay here, and the text is saved", async () => {
    const answer = await waiting();
    await press(await screen.findByRole("button", { name: "Stay here" }));
    await answer();
    expect(selected()).toBe("first");
    expect(phase()).toBe("closed");
  });

  it("is replaced by a newer press", async () => {
    const answer = await waiting();
    await ways["the sidebar"]().go();
    await answer();
    expect(selected()).toBe("first");
    expect(push).toHaveBeenCalledExactlyOnceWith("/trash");
  });

  it.each([
    ["the idea on screen", () => press(pool("Plan the release"))],
    ["the page on screen", () => act2(async () => cancelWaitingTriageDeparture())],
  ])("is cancelled by a press on %s", async (_name, pressIt) => {
    const answer = await waiting();
    await pressIt();
    await answer();
    expect(selected()).toBe("first");
    expect(phase()).toBe("closed");
  });

  it("does not go on under a launcher opened again, nor under a dialog of another owner", async () => {
    const answer = serverAnswers("applied");
    await openWorkspace();
    await openEditor("title");
    type("Written");
    focusOutside();
    act(() => useQuickCaptureStore.getState().openLauncher(null));
    await ways["an idea by a toast or the launcher"]().go();
    act(() => useQuickCaptureStore.getState().closeAll());
    act(() => useQuickCaptureStore.getState().openLauncher(null));
    await answer();
    expect(selected()).toBe("first");
    cleanup();
    act(() => useQuickCaptureStore.getState().closeAll());
    store.saveScratchTitle.mockReset();
    const other = await waiting();
    const dialog = document.createElement("div");
    dialog.setAttribute("role", "dialog");
    dialog.dataset.testOutside = "";
    document.body.append(dialog);
    await other();
    expect(selected()).toBe("first");
  });

  it("does not move the page behind the panel of a removal told while a row was saved", async () => {
    const answer = serverAnswers("applied");
    await openWorkspace();
    await openEditor("row");
    type("Written");
    await ways["another idea"]().go();
    account.bits = [{ ...account.bits[0], deletedAt: 9 }, account.bits[1]];
    act(() => account.listeners.forEach((emit) => emit()));
    await settle();
    await answer();
    expect(useTriageStore.getState()).toMatchObject({ selectedScratchId: "first", externalScratchRemoval: { scratchId: "first" } });
  });

  it.each(["another idea", "an idea by a toast or the launcher"])("goes on by %s without the focus of a field typed in meanwhile", async (name) => {
    const answer = serverAnswers("applied");
    await openWorkspace();
    await openEditor("title");
    type("Written");
    focusOutside();
    await ways[name]().go();
    const search = document.createElement("input");
    search.dataset.testOutside = "";
    document.body.append(search);
    act(() => search.focus());
    await answer();
    expect(selected()).toBe("done");
    expect(search).toHaveFocus();
  });

  it("ends with the page, when that is left in another way", async () => {
    const answer = await waiting();
    cleanup();
    await answer();
    expect(selected()).toBe("first");
  });

  it("does not go to an idea that is gone by then, nor under something opened since", async () => {
    const answer = await waiting();
    account.bits = account.bits.map((bit) => (bit.id === "done" ? { ...bit, deletedAt: 9 } : bit));
    act(() => account.listeners.forEach((emit) => emit()));
    await settle();
    await answer();
    expect(selected()).toBe("first");
    cleanup();
    account.bits = [idea("first", "Plan the release", 3), idea("done", "Collect feedback", 2)];
    store.saveScratchTitle.mockReset();
    const other = await waiting();
    act(() => useQuickCaptureStore.getState().openLauncher(null));
    await other();
    expect(selected()).toBe("first");
  });
});

it("gives a stopped editor the focus once the launcher it was left from has closed", async () => {
  const answer = serverAnswers("conflict");
  await openWorkspace();
  await openEditor("title");
  type("Written");
  await press(pool("Collect feedback"));
  await answer();
  act(() => (document.activeElement as HTMLElement).blur());
  act(() => useQuickCaptureStore.getState().openLauncher(null));
  expect(await ways["an idea by a toast or the launcher"]().go()).toBe("decision-required");
  expect(field()).not.toHaveFocus();
  act(() => useQuickCaptureStore.getState().closeAll());
  await settle();
  expect(field()).toHaveFocus();
});

it("holds nobody while the panel tells of a removed idea", async () => {
  await openWorkspace();
  await openEditor("title");
  type("Written");
  focusOutside();
  account.bits = [{ ...account.bits[0], deletedAt: 9 }, account.bits[1]];
  act(() => account.listeners.forEach((emit) => emit()));
  await settle();
  expect(useTriageStore.getState().externalScratchRemoval).not.toBeNull();
  await ways["the sidebar"]().go();
  expect(push).toHaveBeenCalledOnce();
});

it("asks before a reload only while the editor holds typed text", async () => {
  const reload = () => !window.dispatchEvent(new Event("beforeunload", { cancelable: true }));
  await openWorkspace();
  await openEditor("title");
  expect(reload()).toBe(false);
  type("Written");
  expect(reload()).toBe(true);
  type("");
  expect(reload()).toBe(false);
});

it("opens the idea on screen without a question about its Add draft, once the text is saved", async () => {
  const answer = serverAnswers("applied");
  await openWorkspace();
  await openEditor("title");
  type("Written");
  focusOutside();
  const { result } = renderHook(() => useOpenIdea());
  expect(await act2(() => result.current("first"))).toBe("decision-required");
  await answer();
  expect(phase()).toBe("closed");
  expect(role("breakdown-departure-sheet")).toBeNull();
  expect(selected()).toBe("first");
});

it("stays, the editor open, while another command runs", async () => {
  store.addBreakdown.mockReturnValue(new Promise(() => {}));
  await openWorkspace();
  await openEditor("title");
  focusOutside();
  await press(screen.getByRole("button", { name: "Add a note..." }));
  const add = document.activeElement!;
  fireEvent.change(add, { target: { value: "A note" } });
  fireEvent.keyDown(add, { key: "Enter" });
  await settle();
  expect(store.addBreakdown).toHaveBeenCalledOnce();
  for (const way of Object.values(ways)) await way().go();
  expect(selected()).toBe("first");
  expect(push).not.toHaveBeenCalled();
  expect(field()).not.toBeNull();
});
