import "@testing-library/jest-dom/vitest";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { useTriageStore } from "@/stores/triage-store";
import type { Bit, Node } from "@/types";
import { TriageWorkspace } from "./triage-workspace";

// The whole workspace with its real panels, hooks and controllers, over a store in memory.

vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn() }), usePathname: () => "/grid/inbox" }));

const account = vi.hoisted(() => ({
  bits: [] as Bit[],
  rows: [] as { id: string; scratchBitId: string; content: string; consumedAt: number | null }[],
  listeners: new Set<() => void>(),
}));
const inbox: Node = { ...baseEntities.node, id: "inbox", title: "Inbox", parentId: null, level: 0, systemRole: "inbox", hiddenFromGrid: true } as Node;
const store = vi.hoisted(() => ({ saveScratchTitle: vi.fn(), saveBreakdown: vi.fn() }));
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
});
afterEach(() => {
  cleanup();
  vi.clearAllMocks();
  account.listeners.clear();
});

describe("an idea opened after an editor was left emptied", () => {
  it.each(["title", "row"] as const)("does not take the %s editor's state with it (Phase 64 MI-1)", async (kind) => {
    await openWorkspace();
    await openEditor(kind);
    fireEvent.change(field()!, { target: { value: "" } });
    await press(pool("Collect feedback"));
    expect(useTriageStore.getState().selectedScratchId).toBe("done");
    expect(field()).toBeNull();
    // Complete: every row of it was placed.
    expect(role("archive-completion-reopen")).not.toBeNull();
  });
});
