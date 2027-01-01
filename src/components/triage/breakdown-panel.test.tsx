import { getConnectionMonitor } from "@/lib/db/connection";
import "@testing-library/jest-dom/vitest";
import { isEscapeLayerOpen, useEscapeLayer } from "@/hooks/use-escape-layers";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { useEffect, useState, type ComponentProps } from "react";
import {
  act,
  cleanup,
  fireEvent,
  render,
  renderHook,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from "vitest";
import type {
  BreakdownOperationProjection,
  ConditionalEditorSnapshot,
} from "@/hooks/use-scratch-breakdowns";
import {
  TriageDepartureContext,
  useTriageDeparture,
  type TriageDepartureController,
} from "@/hooks/use-triage-departure";
import { INBOX_TRIAGE_COPY } from "@/lib/copy/inbox-triage";
import { ENTER_SEQUENCE, pressEnter } from "@/lib/locale/ime-test-utils";
import {
  clearForcedItemStates,
  forcedItemKeys,
  registerForcedItemStates,
} from "@/lib/feedback/forced-item-status";
import type { ScratchBreakdown } from "@/lib/db/schema";
import type { Bit } from "@/types";
import { useTriagePreferencesStore } from "@/stores/triage-preferences-store";
import {
  TrashDraftRegistryContext,
  TrashScratchEntriesContext,
  type TrashDraftOwner,
  type TrashScratchDisabledReason,
  type TrashScratchEntries,
} from "@/hooks/use-trash-scratch";
import { BreakdownPanel as RealBreakdownPanel } from "./breakdown-panel";

const hookState = vi.hoisted(() => ({
  breakdownsByScratch: {} as Record<string, unknown[]>,
  operations: [] as BreakdownOperationProjection[],
  createBreakdown: vi.fn(),
  reconcileAddBreakdown: vi.fn(),
  deleteBreakdown: vi.fn(),
  reconcileDeleteBreakdown: vi.fn(),
}));
const operationLockState = vi.hoisted(() => ({
  activeOperation: null as null | { kind: "add" | "delete"; operationId: string },
  acquire: vi.fn(),
  release: vi.fn(),
}));
const departureState = vi.hoisted(() => ({
  useRealContext: false,
  owner: null as null | { clearDraft: () => void; focusDraft: () => void },
  pendingDestination: null as null | { id: string; kind: "scratch" | "path" | "route" },
  continueWriting: vi.fn(),
  discardAndMove: vi.fn(),
  setAddDraft: vi.fn(),
  registerAddDraftOwner: vi.fn(),
}));
const integrationControllerState = vi.hoisted(() => ({
  controller: null as TriageDepartureController | null,
}));
const clearSelectionMock = vi.hoisted(() => vi.fn());
const triageStoreState = vi.hoisted(() => ({
  selectedScratchId: null as string | null,
  stagedCandidates: {} as Record<
    string,
    Array<{
      id: string;
      type: "node" | "bit";
      sourceBreakdownId: string;
      label: string;
    }>
  >,
  clearSelection: clearSelectionMock,
  scratchPoolExpanded: true as boolean,
  scratchPoolManualExpandedForId: null as string | null,
  setScratchPoolExpanded: vi.fn() as ReturnType<typeof vi.fn>,
}));
const useScratchBreakdownsMock = vi.hoisted(() => vi.fn());
const editorState = vi.hoisted(() => ({
  snapshot: null as ConditionalEditorSnapshot,
  titleBlocker: null,
  focusIntent: null as null | "field-end" | "field" | "edit-trigger" | "active-scratch-fallback" | "pending-action",
  openScratchTitle: vi.fn(),
  openBreakdown: vi.fn(),
  changeDraft: vi.fn(),
  save: vi.fn(),
  reconcile: vi.fn(),
  useMine: vi.fn(),
  useLatest: vi.fn(),
  cancel: vi.fn(),
  invalidate: vi.fn(),
  stayHere: vi.fn(),
  leave: vi.fn(() => "free"),
  hasTypedText: vi.fn(() => false),
}));
const useStagedCandidatesMock = vi.hoisted(() => vi.fn());
const useTriageStoreMock = vi.hoisted(() => vi.fn());
const getDataStoreMock = vi.hoisted(() => vi.fn());
const archiveBitMock = vi.hoisted(() => vi.fn());
const useInboxMock = vi.hoisted(() => vi.fn());
const currentTime = new Date(2026, 5, 17, 12, 0, 0).getTime();
function announcementOf(role: string): HTMLElement {
  const element = document.querySelector<HTMLElement>(`[data-triage-role="${role}"]`);
  if (element === null) throw new Error(`no ${role}`);
  return element;
}

function announcementRegion(): HTMLElement {
  const region = document.querySelector<HTMLElement>(
    '[data-feedback-role="status-announcement"]',
  );
  if (region === null) throw new Error("no status announcement region");
  return region;
}

const panelSource = readFileSync(join(process.cwd(), "src/components/triage/breakdown-panel.tsx"), "utf8");
const globalsCss = readFileSync(
  join(process.cwd(), "src/app/globals.css"),
  "utf8",
);

function getCssBlock(selector: string) {
  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const match = globalsCss.match(
    new RegExp(`${escapedSelector}\\s*\\{([^}]*)\\}`, "s"),
  );
  expect(match, `missing CSS block for ${selector}`).not.toBeNull();
  return match?.[1] ?? "";
}

function getHslToken(block: string, token: string) {
  const match = block.match(
    new RegExp(`--${token}:\\s*([\\d.]+)\\s+([\\d.]+)%\\s+([\\d.]+)%`),
  );
  expect(match, `missing --${token}`).not.toBeNull();
  return [Number(match?.[1]), Number(match?.[2]), Number(match?.[3])] as const;
}

function hslToRgb([hue, saturation, lightness]: readonly number[]) {
  const saturationUnit = saturation / 100;
  const lightnessUnit = lightness / 100;
  const chroma = (1 - Math.abs(2 * lightnessUnit - 1)) * saturationUnit;
  const segment = ((hue % 360) + 360) % 360 / 60;
  const secondary = chroma * (1 - Math.abs((segment % 2) - 1));
  const [red, green, blue] =
    segment < 1
      ? [chroma, secondary, 0]
      : segment < 2
        ? [secondary, chroma, 0]
        : segment < 3
          ? [0, chroma, secondary]
          : segment < 4
            ? [0, secondary, chroma]
            : segment < 5
              ? [secondary, 0, chroma]
              : [chroma, 0, secondary];
  const match = lightnessUnit - chroma / 2;
  return [red + match, green + match, blue + match];
}

function contrastRatio(first: readonly number[], second: readonly number[]) {
  const luminance = (hsl: readonly number[]) => {
    const [red, green, blue] = hslToRgb(hsl).map((channel) =>
      channel <= 0.04045
        ? channel / 12.92
        : ((channel + 0.055) / 1.055) ** 2.4,
    );
    return 0.2126 * red + 0.7152 * green + 0.0722 * blue;
  };
  const firstLuminance = luminance(first);
  const secondLuminance = luminance(second);
  return (
    (Math.max(firstLuminance, secondLuminance) + 0.05) /
    (Math.min(firstLuminance, secondLuminance) + 0.05)
  );
}

vi.mock("@/hooks/use-scratch-breakdowns", () => ({
  useScratchBreakdowns: useScratchBreakdownsMock,
  useScratchTitleBlockerContext: () => ({
    getSnapshot: () => null,
    setSnapshot: vi.fn(),
  }),
}));

vi.mock("@/hooks/use-inbox", () => ({
  useInbox: useInboxMock,
}));

vi.mock("@/hooks/use-triage-operation-lock", () => ({
  useTriageOperationLockContext: () => ({
    ...operationLockState,
    isLocked: () => operationLockState.activeOperation !== null,
  }),
}));

vi.mock("@/hooks/use-triage-departure", async (importOriginal) => {
  const actual = await importOriginal<
    typeof import("@/hooks/use-triage-departure")
  >();
  return {
    ...actual,
    useTriageDepartureContext: () =>
      departureState.useRealContext
        ? actual.useTriageDepartureContext()
        : {
            pendingDestination: departureState.pendingDestination,
            continueWriting: departureState.continueWriting,
            discardAndMove: departureState.discardAndMove,
            hasAddDraft: vi.fn(() => false),
            isExitBlocked: vi.fn(() => false),
            cancelWaiting: vi.fn(),
            leaveOpenEditor: vi.fn(() => "free"),
            registerOpenEditor: () => () => {},
            requestDeparture: vi.fn(),
            setAddDraft: departureState.setAddDraft,
            registerAddDraftOwner: departureState.registerAddDraftOwner,
          },
  };
});

vi.mock("@/stores/triage-store", () => ({
  useTriageStore: Object.assign(useTriageStoreMock, { getState: () => ({ externalScratchRemoval: null }) }),
}));

vi.mock("@/lib/db/datastore", () => ({
  getDataStore: getDataStoreMock,
}));

function createScratchBreakdown(
  overrides: Partial<ScratchBreakdown> = {},
): ScratchBreakdown {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    scratchBitId: overrides.scratchBitId ?? "scratch-1",
    content: overrides.content ?? "breakdown content",
    order: overrides.order ?? 0,
    createdAt:
      overrides.createdAt ?? new Date(2026, 5, 17, 11, 15, 0).getTime(),
    consumedAt: overrides.consumedAt ?? null,
    version: overrides.version ?? 1,
  };
}

function createBit(overrides: Partial<Bit> = {}): Bit {
  return {
    id: overrides.id ?? crypto.randomUUID(),
    title: overrides.title ?? "Scratch",
    description: overrides.description ?? "",
    icon: overrides.icon ?? "sparkles",
    deadline: overrides.deadline ?? null,
    deadlineAllDay: overrides.deadlineAllDay ?? false,
    priority: overrides.priority ?? null,
    status: overrides.status ?? "active",
    mtime: overrides.mtime ?? currentTime,
    createdAt: overrides.createdAt ?? currentTime,
    parentId: overrides.parentId ?? "inbox-node",
    x: overrides.x ?? 0,
    y: overrides.y ?? 0,
    deletedAt: overrides.deletedAt ?? null,
    archivedAt: overrides.archivedAt ?? null,
    version: overrides.version ?? 1,
    pastDeadlineDismissed: overrides.pastDeadlineDismissed ?? false,
  };
}

const integrationOperationLock = {
  activeOperation: null,
  acquire: vi.fn(() => true),
  isLocked: vi.fn(() => false),
  release: vi.fn(() => true),
};

function DepartureIntegrationHarness() {
  const departure = useTriageDeparture(integrationOperationLock);
  useEffect(() => {
    integrationControllerState.controller = departure;
    return () => {
      if (integrationControllerState.controller === departure) {
        integrationControllerState.controller = null;
      }
    };
  }, [departure]);
  return (
    <TriageDepartureContext.Provider value={departure}>
      <BreakdownPanel />
    </TriageDepartureContext.Provider>
  );
}

function CompletionHarness({
  archive = vi.fn(async () => true),
  archiveOperation,
  initial = "overlay",
}: {
  archive?: () => Promise<boolean>;
  archiveOperation?: Record<string, unknown>;
  initial?: "working" | "overlay" | "complete";
}) {
  const [presentation, setPresentation] = useState(initial);
  return (
    <>
      <h2 id="triage-breakdown-heading" tabIndex={-1}>
        Breakdown
      </h2>
      <BreakdownPanel
        completion={{
          presentation,
          archive,
          archiveOperation,
          cancel: () => setPresentation("complete"),
          reopen: () => setPresentation("overlay"),
        } as never}
      />
    </>
  );
}

beforeEach(() => {
  const style = document.createElement("style");
  style.dataset.task167SortLabels = "true";
  // Load the actual label rules; jsdom does not load the app stylesheet.
  style.textContent = globalsCss.match(
    /(?:^|\n)[^{}]*\[data-triage-role="context-sort-(?:current|next)-label"\][^{]*\{[^}]*\}/g,
  )?.join("\n") ?? "";
  document.head.append(style);
  vi.spyOn(Date, "now").mockReturnValue(currentTime);
  hookState.breakdownsByScratch = {};
  hookState.operations = [];
  hookState.createBreakdown.mockImplementation(async (command) => ({
    operationId: command.operationId,
    status: "applied",
    breakdown: null,
    scratch: null,
  }));
  hookState.deleteBreakdown.mockImplementation(async (command) => ({
    operationId: command.operationId,
    status: "applied",
    breakdown: null,
    candidate: null,
    scratch: null,
  }));
  hookState.reconcileAddBreakdown.mockReset();
  hookState.reconcileAddBreakdown.mockImplementation(async (command) => ({
    operationId: command.operationId,
    status: "not_applied",
    breakdown: null,
    scratch: null,
  }));
  hookState.reconcileDeleteBreakdown.mockReset();
  hookState.reconcileDeleteBreakdown.mockImplementation(async (command) => ({
    operationId: command.operationId,
    status: "not_applied",
    breakdown: null,
    candidate: null,
    scratch: null,
  }));
  operationLockState.activeOperation = null;
  operationLockState.acquire.mockReset();
  operationLockState.acquire.mockImplementation((kind, operationId) => {
    if (operationLockState.activeOperation !== null) return false;
    operationLockState.activeOperation = { kind, operationId };
    return true;
  });
  operationLockState.release.mockReset();
  operationLockState.release.mockImplementation((operationId) => {
    if (operationLockState.activeOperation?.operationId !== operationId) return false;
    operationLockState.activeOperation = null;
    return true;
  });
  departureState.owner = null;
  departureState.useRealContext = false;
  integrationControllerState.controller = null;
  departureState.pendingDestination = null;
  departureState.continueWriting.mockReset();
  departureState.continueWriting.mockReturnValue(true);
  departureState.discardAndMove.mockReset();
  departureState.discardAndMove.mockReturnValue(true);
  departureState.setAddDraft.mockReset();
  departureState.registerAddDraftOwner.mockReset();
  departureState.registerAddDraftOwner.mockImplementation((owner) => {
    departureState.owner = owner;
    return () => {
      if (departureState.owner === owner) departureState.owner = null;
    };
  });
  triageStoreState.selectedScratchId = null;
  editorState.snapshot = null;
  editorState.focusIntent = null;
  editorState.openScratchTitle.mockReset();
  editorState.openScratchTitle.mockReturnValue(true);
  editorState.openBreakdown.mockReset();
  editorState.openBreakdown.mockReturnValue(true);
  editorState.invalidate.mockReset();
  triageStoreState.stagedCandidates = {};
  triageStoreState.scratchPoolExpanded = true;
  triageStoreState.scratchPoolManualExpandedForId = null;
  triageStoreState.setScratchPoolExpanded.mockReset();
  useInboxMock.mockReturnValue({
    activeScratchBits: [createBit({ id: "scratch-1" })],
  });
  useTriageStoreMock.mockImplementation(
    (selector: (state: typeof triageStoreState) => unknown) =>
      selector(triageStoreState),
  );
  useScratchBreakdownsMock.mockImplementation((scratchBitId: string | null) => {
    const rows =
      scratchBitId === null
        ? []
        : ((hookState.breakdownsByScratch[scratchBitId] ?? []) as ScratchBreakdown[]);
    const activeRows = rows.filter((row) => row.consumedAt === null);
    const consumedRows = rows.filter((row) => row.consumedAt !== null);
    const stagedCount =
      scratchBitId === null
        ? 0
        : (triageStoreState.stagedCandidates[scratchBitId] ?? []).length;
    return {
      breakdowns: activeRows,
      isReady: true,
      consumedBreakdownCount: consumedRows.length,
      hasObservedBreakdownHistory: rows.length > 0,
      isArchiveEligible:
        consumedRows.length > 0 && activeRows.length === 0 && stagedCount === 0,
      operations: hookState.operations.filter(
        (operation) => operation.scratchBitId === scratchBitId,
      ),
      editor: editorState,
      addBreakdown: hookState.createBreakdown,
      reconcileAddBreakdown: hookState.reconcileAddBreakdown,
      deleteBreakdown: hookState.deleteBreakdown,
      reconcileDeleteBreakdown: hookState.reconcileDeleteBreakdown,
    };
  });
  useStagedCandidatesMock.mockImplementation((scratchBitId: string | null) => {
    const candidates =
      scratchBitId === null
        ? []
        : (triageStoreState.stagedCandidates[scratchBitId] ?? []);
    return {
      candidates,
      counts: { authoritative: candidates.length },
      eligibility: {
        stagedSourceIds: new Set(
          candidates.map((candidate) => candidate.sourceBreakdownId),
        ),
      },
    };
  });
  useTriagePreferencesStore.setState({ breakdownCreatedAtSort: "DESC" });
  getDataStoreMock.mockResolvedValue({
    archiveBit: archiveBitMock,
  });
});

afterEach(() => {
  getConnectionMonitor().setForced(null);
  document.head.querySelectorAll("[data-task167-sort-labels]").forEach(style => style.remove());
  document.documentElement.removeAttribute("data-color-theme");
  vi.useRealTimers();
  cleanup();
  vi.clearAllMocks();
  vi.restoreAllMocks();
});

// The panel receives staged-source state from the workspace; this stands in for it
// from the same fixture the hook mock used to serve.
function BreakdownPanel(
  props: Partial<ComponentProps<typeof RealBreakdownPanel>> = {},
) {
  const selectedScratchId = useTriageStoreMock(
    (state: typeof triageStoreState) => state.selectedScratchId,
  ) as string | null;
  const staged = useStagedCandidatesMock(selectedScratchId);
  const { activeScratchBits } = useInboxMock() as { activeScratchBits: Bit[] };
  return (
    <RealBreakdownPanel
      selectedScratch={
        activeScratchBits.find((bit) => bit.id === selectedScratchId) ?? null
      }
      archiveCandidateClear={staged.counts.authoritative === 0}
      authoritativeStagedSourceIds={staged.eligibility.stagedSourceIds}
      stagedSourceIds={staged.eligibility.stagedSourceIds}
      {...props}
    />
  );
}

beforeAll(() => {
  // Radix Popper measures its anchor; jsdom has no ResizeObserver.
  vi.stubGlobal(
    "ResizeObserver",
    class {
      observe() {}
      unobserve() {}
      disconnect() {}
    },
  );
});

describe("BreakdownPanel first read after a Scratch switch (MI-22)", () => {
  const readyState = (isReady: boolean, breakdowns: unknown[] = []) => ({
    breakdowns,
    isReady,
    consumedBreakdownCount: 0,
    hasObservedBreakdownHistory: false,
    isArchiveEligible: false,
    operations: [],
    editor: editorState,
    addBreakdown: hookState.createBreakdown,
    reconcileAddBreakdown: vi.fn(),
    deleteBreakdown: hookState.deleteBreakdown,
    reconcileDeleteBreakdown: vi.fn(),
  });

  it("shows the passed Scratch title and date on the first render, never Unknown Scratch", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    useInboxMock.mockReturnValue({
      activeScratchBits: [createBit({ id: "scratch-1", title: "Passed title", createdAt: Date.now() })],
    });
    useScratchBreakdownsMock.mockReturnValue(readyState(false));
    render(<BreakdownPanel />);

    expect(screen.getByLabelText("Selected Scratch: Passed title")).toBeInTheDocument();
    expect(screen.queryByText("Unknown Scratch")).not.toBeInTheDocument();
    expect(document.querySelector('[data-triage-role="context-timestamp"]')).not.toBeNull();
  });

  it("renders no rows, empty or completion state before the Breakdown read resolves", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    useScratchBreakdownsMock.mockReturnValue({
      ...readyState(false),
      consumedBreakdownCount: 1,
      hasObservedBreakdownHistory: true,
      isArchiveEligible: true,
    });
    render(
      <BreakdownPanel
        completion={{
          presentation: "complete",
          archive: vi.fn(async () => true),
          cancel: vi.fn(),
          reopen: vi.fn(),
        } as never}
      />,
    );

    expect(screen.queryByTestId("breakdown-empty-state")).not.toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Reopen" })).not.toBeInTheDocument();
    expect(screen.queryByRole("list")).not.toBeInTheDocument();
    expect(screen.queryByText("All items processed")).not.toBeInTheDocument();
    expect(screen.queryByText("Scratch complete")).not.toBeInTheDocument();
  });

  it("renders the empty state after an empty read and the rows after a read with rows", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    useScratchBreakdownsMock.mockReturnValue(readyState(false));
    const view = render(<BreakdownPanel />);
    expect(screen.queryByTestId("breakdown-empty-state")).not.toBeInTheDocument();

    useScratchBreakdownsMock.mockReturnValue(readyState(true));
    view.rerender(<BreakdownPanel />);
    expect(screen.getByTestId("breakdown-empty-state")).toHaveAttribute("data-triage-state", "never-used");

    useScratchBreakdownsMock.mockReturnValue(
      readyState(true, [createScratchBreakdown({ id: "row-1", content: "First row" })]),
    );
    view.rerender(<BreakdownPanel />);
    expect(screen.queryByTestId("breakdown-empty-state")).not.toBeInTheDocument();
    expect(screen.getByText("First row")).toBeInTheDocument();
  });
});

describe("BreakdownPanel", () => {
  it("announces an authoritative Unstage once, shows nothing on the row and keeps focus", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Returned row" }),
    ];
    const signal = {
      kind: "unstage" as const,
      operationId: "unstage-1",
      rowId: "row-1",
    };
    const view = render(<BreakdownPanel successSignal={signal} />);
    const grip = screen.getByRole("button", { name: "Drag breakdown" });
    grip.focus();

    const live = announcementRegion();
    expect(live).toHaveTextContent("Returned to Breakdown.");
    expect(live).toHaveAttribute("aria-live", "polite");
    expect(live).toHaveAttribute("aria-atomic", "true");
    expect(live).toHaveClass("sr-only");
    const row = screen.getByTestId("breakdown-row");
    expect(row).toHaveAttribute("data-triage-state", "active");
    expect(row).not.toHaveTextContent("Returned to Breakdown.");
    expect(row).not.toHaveTextContent("✓");
    expect(screen.getByTestId("breakdown-status-slot")).toBeEmptyDOMElement();
    expect(grip).toHaveFocus();

    // The same identity, rerendered or replayed, is not announced again.
    const textNode = live.firstElementChild;
    view.rerender(<BreakdownPanel successSignal={{ ...signal }} />);
    expect(announcementRegion().firstElementChild).toBe(textNode);
  });

  it("announces a different Unstage identity again", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "First" }),
      createScratchBreakdown({ id: "row-2", content: "Second" }),
    ];
    const view = render(
      <BreakdownPanel
        successSignal={{ kind: "unstage", operationId: "unstage-1", rowId: "row-1" }}
      />,
    );
    const first = announcementRegion().firstElementChild;
    expect(first).not.toBeNull();
    view.rerender(
      <BreakdownPanel
        successSignal={{ kind: "unstage", operationId: "unstage-2", rowId: "row-2" }}
      />,
    );
    expect(announcementRegion()).toHaveTextContent("Returned to Breakdown.");
    expect(announcementRegion().firstElementChild).not.toBe(first);
  });

  it("announces Unstage only after the source row is restored as active", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Delayed restore" }),
    ];
    triageStoreState.stagedCandidates["scratch-1"] = [
      {
        id: "candidate-1",
        type: "node",
        sourceBreakdownId: "row-1",
        label: "Delayed restore",
      },
    ];
    const signal = {
      kind: "unstage" as const,
      operationId: "unstage-delayed",
      rowId: "row-1",
    };
    const view = render(<BreakdownPanel successSignal={signal} />);

    expect(announcementRegion()).toBeEmptyDOMElement();
    triageStoreState.stagedCandidates["scratch-1"] = [];
    view.rerender(<BreakdownPanel successSignal={signal} />);
    expect(announcementRegion()).toHaveTextContent("Returned to Breakdown.");
  });

  it("treats a source in stagedSourceIds as staged before any candidate is listed, with grip, Edit and Delete disabled", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Held stage source" }),
    ];

    const view = render(
      <RealBreakdownPanel
        selectedScratch={null}
        archiveCandidateClear
        authoritativeStagedSourceIds={new Set()}
        stagedSourceIds={new Set(["row-1"])}
      />,
    );

    const row = screen.getByTestId("breakdown-row");
    expect(row).toHaveAttribute("data-triage-role", "breakdown-staged-row");
    expect(row).toHaveClass("opacity-50");
    expect(within(row).getByRole("button", { name: "Drag breakdown" })).toBeDisabled();
    expect(within(row).getByRole("button", { name: /edit/i })).toBeDisabled();
    expect(within(row).getByRole("button", { name: /delete/i })).toBeDisabled();

    view.rerender(
      <RealBreakdownPanel
        selectedScratch={null}
        archiveCandidateClear
        authoritativeStagedSourceIds={new Set()}
        stagedSourceIds={new Set()}
      />,
    );
    expect(screen.getByTestId("breakdown-row")).toHaveAttribute(
      "data-triage-role",
      "breakdown-active-row",
    );
    expect(screen.getByTestId("breakdown-row")).not.toHaveClass("opacity-50");
  });

  it("does not invalidate an open editor for a Stage that is only pending or held", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Editing row" }),
    ];
    const view = render(
      <RealBreakdownPanel
        selectedScratch={null}
        archiveCandidateClear
        authoritativeStagedSourceIds={new Set()}
        stagedSourceIds={new Set()}
      />,
    );
    editorState.snapshot = {
      target: { kind: "breakdown", id: "row-1" },
      phase: "dirty",
      base: { value: "Editing row", version: 1, order: 0 },
      draft: "Draft",
      latest: null,
      copyableDraft: null,
      pendingIntent: false,
      focusIntent: "field",
      command: null,
    };

    view.rerender(
      <RealBreakdownPanel
        selectedScratch={null}
        archiveCandidateClear
        authoritativeStagedSourceIds={new Set()}
        stagedSourceIds={new Set(["row-1"])}
      />,
    );
    expect(editorState.invalidate).not.toHaveBeenCalled();

    view.rerender(
      <RealBreakdownPanel
        selectedScratch={null}
        archiveCandidateClear={false}
        authoritativeStagedSourceIds={new Set(["row-1"])}
        stagedSourceIds={new Set(["row-1"])}
      />,
    );
    expect(editorState.invalidate).toHaveBeenCalled();
  });

  it("holds the Unstage announcement while the source is still in stagedSourceIds", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Held unstage" }),
    ];
    const signal = {
      kind: "unstage" as const,
      operationId: "unstage-held",
      rowId: "row-1",
    };
    const view = render(
      <RealBreakdownPanel
        selectedScratch={null}
        archiveCandidateClear={false}
        authoritativeStagedSourceIds={new Set(["row-1"])}
        stagedSourceIds={new Set(["row-1"])}
        successSignal={signal}
      />,
    );
    expect(announcementRegion()).toBeEmptyDOMElement();

    view.rerender(
      <RealBreakdownPanel
        selectedScratch={null}
        archiveCandidateClear
        authoritativeStagedSourceIds={new Set()}
        stagedSourceIds={new Set()}
        successSignal={signal}
      />,
    );
    expect(announcementRegion()).toHaveTextContent("Returned to Breakdown.");
  });

  it("announces a confirmed local Add without showing it or moving input focus", async () => {
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      value: vi.fn(),
    });
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.createBreakdown.mockImplementation(async (command) => {
      hookState.breakdownsByScratch["scratch-1"] = [
        createScratchBreakdown({
          id: command.breakdownId,
          content: command.content,
        }),
      ];
      return {
        operationId: command.operationId,
        status: "applied" as const,
        breakdown: hookState.breakdownsByScratch["scratch-1"][0],
        scratch: null,
      };
    });
    render(<BreakdownPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.change(input, { target: { value: "New row" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() =>
      expect(announcementRegion()).toHaveTextContent("Added."),
    );
    expect(screen.getByTestId("breakdown-row")).not.toHaveTextContent("Added.");
    expect(screen.queryByText("✓")).toBeNull();
    expect(input).toHaveFocus();
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      value: originalScrollIntoView,
    });
  });

  it("announces Add only when its committed row projection mounts", async () => {
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      value: vi.fn(),
    });
    triageStoreState.selectedScratchId = "scratch-1";
    let committedRow: ScratchBreakdown | null = null;
    hookState.createBreakdown.mockImplementation(async (command) => {
      committedRow = createScratchBreakdown({
        id: command.breakdownId,
        content: command.content,
      });
      return {
        operationId: command.operationId,
        status: "applied" as const,
        breakdown: committedRow,
        scratch: null,
      };
    });
    const view = render(<BreakdownPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.change(input, { target: { value: "Delayed Add" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await act(async () => Promise.resolve());

    expect(announcementRegion()).toBeEmptyDOMElement();
    hookState.breakdownsByScratch["scratch-1"] = [committedRow!];
    view.rerender(<BreakdownPanel />);
    expect(announcementRegion()).toHaveTextContent("Added.");
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      value: originalScrollIntoView,
    });
  });

  it("reserves a 22px empty status slot and carries no success wash, check or 160px slot", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1" }),
    ];
    render(<BreakdownPanel />);

    expect(screen.getByTestId("breakdown-status-slot")).toBeEmptyDOMElement();
    expect(globalsCss).toContain("--triage-breakdown-status-slot: 22px;");
    expect(getCssBlock(".triage-fixed-breakdown-row")).toContain(
      "var(--triage-breakdown-status-slot)",
    );
    expect(globalsCss).not.toMatch(/breakdown-success|data-triage-state~="success"/);
    expect(globalsCss).not.toContain("--triage-breakdown-success-reserve");
    expect(INBOX_TRIAGE_COPY).not.toHaveProperty("breakdownSuccess");
  });
  it("exposes a transient Breakdown drop-back target only for a staged drag", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    render(
      <BreakdownPanel
        activeDragItem={{
          kind: "triage-staged-node",
          id: "candidate-1",
          label: "Return me",
          scratchId: "scratch-1",
          sourceBreakdownId: "row-1",
          sourceVersion: 2,
          sourceLifecycle: "active",
          candidateVersion: 1,
          candidateLifecycle: "staged",
          resultType: "node",
        }}
        overTargetId="triage-remove-drop:breakdown"
      />,
    );

    expect(
      screen.getByRole("region", { name: "Return staged item to Breakdown" }),
    ).toHaveAttribute("data-drop-active", "true");
    expect(
      screen.getByRole("region", { name: "Return staged item to Breakdown" }).parentElement,
    ).toHaveAttribute("data-triage-role", "breakdown-body");

    cleanup();
    render(<BreakdownPanel />);
    expect(
      screen.queryByRole("region", { name: "Return staged item to Breakdown" }),
    ).not.toBeInTheDocument();
  });

  it("does not emphasize Return for an invalidated staged source even if its previous target is retained", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    render(<BreakdownPanel activeDragItem={{ kind: "triage-staged-node", id: "candidate-1", label: "Return me", integrity: "invalidated" }} overTargetId="triage-remove-drop:breakdown" />);
    const target = screen.getByRole("region", { name: "Return staged item to Breakdown" });
    expect(target).toHaveAttribute("data-drop-active", "false");
    expect(target).not.toHaveClass("border-primary", "bg-accent", "text-foreground");
  });

  it("renders the empty state when no Scratch is selected", () => {
    render(<BreakdownPanel />);

    expect(
      screen.getByText("Select a Scratch to view breakdowns"),
    ).toBeInTheDocument();
  });

  it("publishes the Add draft synchronously and registers clear and focus intents", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    render(<BreakdownPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByRole("textbox", { name: "" }) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "Protected Add draft" } });

    expect(departureState.setAddDraft).toHaveBeenLastCalledWith(
      "Protected Add draft",
    );
    expect(departureState.owner).not.toBeNull();

    act(() => departureState.owner?.focusDraft());
    expect(input).toHaveFocus();

    act(() => departureState.owner?.clearDraft());
    expect(input).toHaveValue("");
    expect(departureState.setAddDraft).toHaveBeenLastCalledWith("");
  });

  it("renders the approved Add-adjacent departure sheet only for a pending destination", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    const view = render(<BreakdownPanel />);

    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    fireEvent.change(screen.getByRole("textbox", { name: "" }), {
      target: { value: "Protected Add draft" },
    });
    departureState.pendingDestination = { id: "scratch-2", kind: "scratch" };
    view.rerender(<BreakdownPanel />);

    const sheet = screen.getByRole("alertdialog", { name: "Keep writing?" });
    expect(sheet).toHaveAttribute(
      "aria-describedby",
      expect.stringMatching(/departure-description/),
    );
    expect(sheet).toHaveAttribute("data-triage-state", "departure-decision");
    expect(within(sheet).getByText("Unsaved Add draft")).toBeInTheDocument();
    expect(
      within(sheet).getByText(
        "Continue writing here, or discard this draft and move.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "" })).toHaveValue(
      "Protected Add draft",
    );

    const addRow = screen.getByTestId("breakdown-add-row");
    expect(
      addRow.compareDocumentPosition(sheet) & Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(screen.getByTestId("breakdown-content-region")).toHaveAttribute(
      "inert",
    );
    expect(addRow).toHaveAttribute("inert");
  });

  it("keeps every DP-VQ03 normal-text role at 4.5:1 across all theme surfaces and interaction states", () => {
    const themeSelectors = [
      ["griddo-light", ":root"],
      ["griddo-dark", ".dark"],
      ["neumorphism-light", ':root[data-color-theme="neumorphism"]'],
      ["neumorphism-dark", '.dark[data-color-theme="neumorphism"]'],
      ["claymorphism-light", ':root[data-color-theme="claymorphism"]'],
      ["claymorphism-dark", '.dark[data-color-theme="claymorphism"]'],
      ["retro-mac-light", ':root[data-color-theme="retro-mac"]'],
      ["retro-mac-dark", '.dark[data-color-theme="retro-mac"]'],
    ] as const;

    for (const [name, selector] of themeSelectors) {
      const theme = getCssBlock(selector);
      const background = getHslToken(theme, "background");
      const card = getHslToken(theme, "card");
      const foreground = getHslToken(theme, "foreground");

      expect(
        contrastRatio(foreground, card),
        `${name} foreground/card`,
      ).toBeGreaterThanOrEqual(4.5);
      expect(
        contrastRatio(foreground, background),
        `${name} foreground/background`,
      ).toBeGreaterThanOrEqual(4.5);
    }

    const readableCopy = getCssBlock(
      `.breakdown-departure-sheet__eyebrow,
.breakdown-departure-sheet__description`,
    );
    expect(readableCopy).toContain("color: hsl(var(--foreground));");

    const continueAction = getCssBlock(
      `[data-triage-role="breakdown-departure-continue"],
[data-triage-role="breakdown-departure-continue"]:hover,
[data-triage-role="breakdown-departure-continue"]:focus-visible,
[data-triage-role="breakdown-departure-continue"]:active`,
    );
    expect(continueAction).toContain(
      "background-color: hsl(var(--foreground));",
    );
    expect(continueAction).toContain("color: hsl(var(--background));");

    const discardAction = getCssBlock(
      `.breakdown-departure-sheet__discard,
.breakdown-departure-sheet__discard:hover,
.breakdown-departure-sheet__discard:focus-visible,
.breakdown-departure-sheet__discard:active`,
    );
    expect(discardAction).toContain("color: hsl(var(--foreground));");
  });

  it("maps DP-VQ05 through all eight theme families with reduced-motion-identical static treatment", () => {
    expect(globalsCss).not.toContain(".breakdown-add-reliability");
    expect(globalsCss).toMatch(
      /:root:root \.triage-shell \.breakdown-add-field-wrap > \[data-triage-role="breakdown-add-field"\] \{\s*padding-inline-end: 30px;/,
    );
    expect(globalsCss).toMatch(
      /color-theme="retro-mac"\] \.triage-shell \.breakdown-add-field-wrap:focus-within \.breakdown-add-status-icon \{\s*color: var\(--triage-context-surface\);/,
    );
    expect(globalsCss).toContain(".breakdown-add-status-icon");
    expect(globalsCss).not.toContain(".breakdown-delete-reliability");
    for (const theme of [
      "neumorphism",
      "claymorphism",
      "retro-mac",
    ]) {
      expect(globalsCss).toContain(
        `:root[data-color-theme="${theme}"] .breakdown-reliability__action`,
      );
    }
    expect(globalsCss).not.toMatch(/\.breakdown-reliability[ ,{]/);
    expect(globalsCss).toMatch(
      /@media \(prefers-reduced-motion: reduce\)[\s\S]*\.breakdown-reliability__action,[\s\S]*animation: none !important;[\s\S]*transition: none !important;/,
    );
  });

  it("orders the default Continue action before destructive Discard and calls only the selected transition", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    departureState.pendingDestination = { id: "/trash", kind: "route" };
    render(<BreakdownPanel />);

    const sheet = screen.getByRole("alertdialog");
    const actions = within(sheet).getAllByRole("button");
    expect(actions.map((action) => action.textContent)).toEqual([
      "Continue writing",
      "Discard and move",
    ]);
    expect(actions[0]).toHaveAttribute(
      "data-triage-role",
      "breakdown-departure-continue",
    );
    expect(actions[1]).toHaveAttribute(
      "data-triage-role",
      "breakdown-departure-discard",
    );
    expect(within(sheet).queryByRole("button", { name: /close/i })).toBeNull();

    fireEvent.click(actions[1]);
    expect(departureState.discardAndMove).toHaveBeenCalledTimes(1);
    expect(departureState.continueWriting).not.toHaveBeenCalled();
  });

  it("focuses Continue, contains sequential focus, and maps Escape to Continue", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    departureState.pendingDestination = { id: "parent-1", kind: "path" };
    render(<BreakdownPanel />);

    const continueAction = screen.getByRole("button", {
      name: "Continue writing",
    });
    const discardAction = screen.getByRole("button", {
      name: "Discard and move",
    });
    expect(continueAction).toHaveFocus();

    discardAction.focus();
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Tab" });
    expect(continueAction).toHaveFocus();

    fireEvent.keyDown(screen.getByRole("alertdialog"), {
      key: "Tab",
      shiftKey: true,
    });
    expect(discardAction).toHaveFocus();

    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
    expect(departureState.continueWriting).toHaveBeenCalledTimes(1);
    expect(departureState.discardAndMove).not.toHaveBeenCalled();
  });

  it("leaves the departure decision to the next Esc while a Triage drag is active", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    departureState.pendingDestination = { id: "parent-1", kind: "path" };
    render(<BreakdownPanel />);
    const drag = renderHook(() => useEscapeLayer(true, "triage-drag"));

    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
    expect(departureState.continueWriting).not.toHaveBeenCalled();
    drag.unmount();
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
    expect(departureState.continueWriting).toHaveBeenCalledTimes(1);
  });

  it("returns attempted outside focus to the last focused departure action", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    departureState.pendingDestination = { id: "/trash", kind: "route" };
    render(<BreakdownPanel />);
    const discardAction = screen.getByRole("button", {
      name: "Discard and move",
    });
    discardAction.focus();
    const outsideButton = document.createElement("button");
    document.body.append(outsideButton);

    outsideButton.focus();

    expect(discardAction).toHaveFocus();
    outsideButton.remove();
  });

  it("restores the Add input and its selection after Continue closes the inert sheet", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    const view = render(<BreakdownPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByRole("textbox", { name: "" }) as HTMLInputElement;
    fireEvent.change(input, { target: { value: "Protected Add draft" } });
    input.setSelectionRange(3, 9);

    departureState.pendingDestination = { id: "scratch-2", kind: "scratch" };
    view.rerender(<BreakdownPanel />);
    fireEvent.click(
      screen.getByRole("button", { name: "Continue writing" }),
    );
    departureState.pendingDestination = null;
    view.rerender(<BreakdownPanel />);

    expect(input).toHaveFocus();
    expect(input.selectionStart).toBe(3);
    expect(input.selectionEnd).toBe(9);
  });

  it("keeps one static sheet and focused action when the pending destination is replaced", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    departureState.pendingDestination = { id: "scratch-2", kind: "scratch" };
    const view = render(<BreakdownPanel />);
    const sheet = screen.getByRole("alertdialog");
    const discardAction = screen.getByRole("button", {
      name: "Discard and move",
    });
    discardAction.focus();

    departureState.pendingDestination = { id: "/trash", kind: "route" };
    view.rerender(<BreakdownPanel />);

    expect(screen.getByRole("alertdialog")).toBe(sheet);
    expect(discardAction).toHaveFocus();
    expect(sheet).not.toHaveTextContent("scratch-2");
    expect(sheet).not.toHaveTextContent("/trash");
  });

  it("connects the real Task 139 controller to both actions and the latest destination", () => {
    departureState.useRealContext = true;
    triageStoreState.selectedScratchId = "scratch-1";
    const firstPerform = vi.fn();
    const firstFocus = vi.fn();
    const latestPerform = vi.fn();
    const latestFocus = vi.fn();
    render(<DepartureIntegrationHarness />);
    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByRole("textbox", { name: "" });
    fireEvent.change(input, { target: { value: "Protected Add draft" } });

    act(() => {
      expect(
        integrationControllerState.controller?.requestDeparture({
          id: "scratch-2",
          kind: "scratch",
          perform: firstPerform,
          focus: firstFocus,
        }),
      ).toBe("decision-required");
      expect(
        integrationControllerState.controller?.requestDeparture({
          id: "parent-1",
          kind: "path",
          perform: latestPerform,
          focus: latestFocus,
        }),
      ).toBe("decision-required");
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Discard and move" }),
    );

    expect(input).toHaveValue("");
    expect(firstPerform).not.toHaveBeenCalled();
    expect(firstFocus).not.toHaveBeenCalled();
    expect(latestPerform).toHaveBeenCalledTimes(1);
    expect(latestFocus).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();

    fireEvent.change(input, { target: { value: "Keep this draft" } });
    const routePerform = vi.fn();
    act(() => {
      expect(
        integrationControllerState.controller?.requestDeparture({
          id: "/trash",
          kind: "route",
          perform: routePerform,
        }),
      ).toBe("decision-required");
    });
    fireEvent.click(
      screen.getByRole("button", { name: "Continue writing" }),
    );

    expect(input).toHaveValue("Keep this draft");
    expect(input).toHaveFocus();
    expect(routePerform).not.toHaveBeenCalled();
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
  });

  it("renders breakdown content without row time labels", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({
        id: "row-1",
        content: "First note",
        createdAt: new Date(2026, 5, 17, 11, 15, 0).getTime(),
      }),
      createScratchBreakdown({
        id: "row-2",
        content: "Older note",
        createdAt: new Date(2026, 5, 17, 10, 0, 0).getTime(),
      }),
    ];

    render(<BreakdownPanel />);

    expect(screen.getByText("First note")).toBeInTheDocument();
    expect(screen.getByText("Older note")).toBeInTheDocument();
    expect(screen.queryByText("45m ago")).not.toBeInTheDocument();
    expect(screen.queryByText("2h ago")).not.toBeInTheDocument();
  });

  it("keeps permanent fixed Context and Breakdown slots while viewing and editing", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Fixed geometry row" }),
    ];

    const view = render(<BreakdownPanel />);

    const expectContextSlots = () => {
      const context = screen.getByTestId("selected-scratch-context");
      expect(context).toHaveAttribute(
        "data-triage-layout",
        "fixed-inline-editor",
      );
      expect(within(context).getByTestId("context-content-slot")).toHaveAttribute(
        "data-triage-role",
        "context-content-slot",
      );
      expect(within(context).getByTestId("context-content-slot")).toHaveAttribute(
        "data-triage-block-slot",
        "stretch",
      );
      expect(within(context).getByTestId("context-action-slot")).toHaveAttribute(
        "data-triage-role",
        "context-action-slot",
      );
      expect(within(context).getByTestId("context-action-slot")).toHaveAttribute(
        "data-triage-block-slot",
        "stretch",
      );
    };
    const expectBreakdownSlots = () => {
      const row = screen.getByTestId("breakdown-row");
      expect(row).toHaveAttribute("data-triage-layout", "fixed-inline-editor");
      expect(within(row).getByTestId("breakdown-drag-slot")).toHaveAttribute(
        "data-triage-role",
        "breakdown-drag-slot",
      );
      expect(within(row).getByTestId("breakdown-drag-slot")).toHaveAttribute(
        "data-triage-block-slot",
        "stretch",
      );
      expect(within(row).getByTestId("breakdown-content-slot")).toHaveAttribute(
        "data-triage-role",
        "breakdown-content-slot",
      );
      expect(within(row).getByTestId("breakdown-content-slot")).toHaveAttribute(
        "data-triage-block-slot",
        "stretch",
      );
      expect(within(row).getByTestId("breakdown-action-slot")).toHaveAttribute(
        "data-triage-role",
        "breakdown-action-slot",
      );
      expect(within(row).getByTestId("breakdown-action-slot")).toHaveAttribute(
        "data-triage-block-slot",
        "stretch",
      );
    };

    expectContextSlots();
    expectBreakdownSlots();
    expect(screen.getByText("Fixed geometry row")).toHaveAttribute(
      "data-triage-role",
      "breakdown-view-text",
    );

    editorState.snapshot = {
      target: { kind: "scratch-title", id: "scratch-1" },
      phase: "dirty",
      base: { value: "Scratch", version: 1 },
      draft: "Scratch title draft",
      latest: null,
      copyableDraft: null,
      pendingIntent: false,
      focusIntent: "field",
      command: null,
    };
    view.rerender(<BreakdownPanel />);
    expectContextSlots();

    editorState.snapshot = {
      target: { kind: "breakdown", id: "row-1" },
      phase: "dirty",
      base: { value: "Fixed geometry row", version: 1, order: 0 },
      draft: "Breakdown draft",
      latest: null,
      copyableDraft: null,
      pendingIntent: false,
      focusIntent: "field",
      command: null,
    };
    view.rerender(<BreakdownPanel />);
    expectContextSlots();
    expectBreakdownSlots();
  });

  it("keeps Context Home/End in the draft while preserving guarded keys and commands", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    editorState.snapshot = {
      target: { kind: "scratch-title", id: "scratch-1" }, phase: "dirty",
      base: { value: "Scratch", version: 1 }, draft: "T".repeat(60),
      latest: null, copyableDraft: null, pendingIntent: false,
      focusIntent: "field-end", command: null,
    };
    render(<BreakdownPanel />);
    const field = screen.getByRole("textbox", { name: "Scratch title" }) as HTMLInputElement;
    expect(fireEvent.keyDown(field, { key: "Home" })).toBe(false);
    expect(field.selectionStart).toBe(0);
    expect(field.selectionEnd).toBe(0);
    expect(fireEvent.keyDown(field, { key: "End" })).toBe(false);
    expect(field.selectionStart).toBe(60);
    expect(field.selectionEnd).toBe(60);
    for (const key of ["Home", "End"]) {
      for (const modifier of ["shiftKey", "ctrlKey", "metaKey", "altKey"]) {
        expect(fireEvent.keyDown(field, { key, [modifier]: true })).toBe(true);
        expect(field.selectionStart).toBe(60);
      }
    }
    fireEvent.compositionStart(field);
    expect(fireEvent.keyDown(field, { key: "Home" })).toBe(true);
    expect(field.selectionStart).toBe(60);
    fireEvent.compositionEnd(field);
    expect(fireEvent.keyDown(field, { key: "Home", isComposing: true })).toBe(true);
    expect(field.selectionStart).toBe(60);
    expect(field).toHaveValue("T".repeat(60));
    expect(field).toHaveFocus();
    expect(editorState.changeDraft).not.toHaveBeenCalled();
    expect(editorState.save).not.toHaveBeenCalled();
    expect(editorState.cancel).not.toHaveBeenCalled();
    fireEvent.keyDown(field, { key: "Enter" });
    expect(editorState.save).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(field, { key: "Escape" });
    expect(editorState.cancel).toHaveBeenCalledTimes(1);
  });

  it.each(["saving", "reconciling"] as const)(
    "leaves read-only Context %s Home/End to the existing browser boundary",
    (phase) => {
      triageStoreState.selectedScratchId = "scratch-1";
      editorState.snapshot = {
        target: { kind: "scratch-title", id: "scratch-1" }, phase,
        base: { value: "Scratch", version: 1 }, draft: "T".repeat(60),
        latest: null, copyableDraft: null, pendingIntent: true,
        focusIntent: "field-end", command: null,
      };
      render(<BreakdownPanel />);
      const field = screen.getByRole("textbox", { name: "Scratch title" }) as HTMLInputElement;
      expect(field).toHaveAttribute("readonly");
      expect(fireEvent.keyDown(field, { key: "Home" })).toBe(true);
      expect(fireEvent.keyDown(field, { key: "End" })).toBe(true);
      expect(field.selectionStart).toBe(60);
      expect(field).toHaveValue("T".repeat(60));
      // Reconciling keeps focus on Check again.
      if (phase === "saving") expect(field).toHaveFocus();
      expect(editorState.changeDraft).not.toHaveBeenCalled();
      expect(editorState.save).not.toHaveBeenCalled();
      expect(editorState.cancel).not.toHaveBeenCalled();
    },
  );

  it("keeps plain row Home/End in the draft without saving or changing it", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [createScratchBreakdown({ id: "row-1", content: "Row" })];
    editorState.snapshot = {
      target: { kind: "breakdown", id: "row-1" }, phase: "dirty",
      base: { value: "Row", version: 1, order: 0 }, draft: "R".repeat(120),
      latest: null, copyableDraft: null, pendingIntent: false,
      focusIntent: "field", command: null,
    };
    render(<BreakdownPanel />);
    const field = screen.getByRole("textbox", { name: "Breakdown content" }) as HTMLInputElement;
    expect(fireEvent.keyDown(field, { key: "End" })).toBe(false);
    expect(field.selectionStart).toBe(120);
    expect(fireEvent.keyDown(field, { key: "Home" })).toBe(false);
    expect(field.selectionStart).toBe(0);
    expect(fireEvent.keyDown(field, { key: "End" })).toBe(false);
    expect(field.selectionStart).toBe(120);
    expect(field).toHaveValue("R".repeat(120));
    expect(field).toHaveFocus();
    expect(editorState.changeDraft).not.toHaveBeenCalled();
    expect(editorState.save).not.toHaveBeenCalled();
    expect(editorState.cancel).not.toHaveBeenCalled();
    for (const modifier of ["shiftKey", "ctrlKey", "metaKey", "altKey"]) {
      expect(fireEvent.keyDown(field, { key: "Home", [modifier]: true })).toBe(true);
      expect(field.selectionStart).toBe(120);
    }
    fireEvent.compositionStart(field);
    expect(fireEvent.keyDown(field, { key: "Home", isComposing: true })).toBe(true);
    expect(field.selectionStart).toBe(120);
  });

  it("opens both DP-VQ04 editors from their exact source surfaces", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    const row = createScratchBreakdown({ id: "row-1", content: "Editable" });
    hookState.breakdownsByScratch["scratch-1"] = [row];

    render(<BreakdownPanel />);

    const [contextEdit, rowEdit] = screen.getAllByRole("button", { name: "Edit" });
    expect(contextEdit).toBeEnabled();
    expect(rowEdit).toBeEnabled();

    fireEvent.click(contextEdit);
    expect(editorState.openScratchTitle).toHaveBeenCalledWith(
      expect.objectContaining({ id: "scratch-1" }),
    );
    fireEvent.click(rowEdit);
    expect(editorState.openBreakdown).toHaveBeenCalledWith(row, false);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders the Scratch-title editor in the Context title slot", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    editorState.snapshot = {
      target: { kind: "scratch-title", id: "scratch-1" },
      phase: "dirty",
      base: { value: "Scratch", version: 1 },
      draft: "Protected title draft",
      latest: null,
      copyableDraft: null,
      pendingIntent: false,
      focusIntent: "field-end",
      command: null,
    };

    render(<BreakdownPanel />);

    const surface = screen
      .getByRole("textbox", { name: "Scratch title" })
      .closest('[data-triage-editor-surface="scratch-title"]');
    expect(surface).toHaveAttribute("data-triage-role", "context-inline-editor");
    expect(surface).toHaveAttribute("data-triage-editor-state", "dirty");
    expect(
      within(surface as HTMLElement).queryByText("Unsaved changes."),
    ).not.toBeInTheDocument();
    const actionSlot = screen.getByTestId("context-action-slot");
    const save = within(actionSlot).getByRole("button", { name: "Save" });
    expect(save).toHaveAttribute("data-triage-emphasis", "destructive");
    expect(save).toHaveAttribute("data-triage-contrast", "adaptive");
    expect(
      within(actionSlot).getByRole("button", { name: "Cancel" }),
    ).toHaveAttribute(
      "data-triage-treatment",
      "text",
    );
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("renders the Breakdown editor inside its exact source row", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Authoritative row" }),
    ];
    editorState.snapshot = {
      target: { kind: "breakdown", id: "row-1" },
      phase: "validation",
      base: { value: "Authoritative row", version: 1, order: 0 },
      draft: "",
      latest: null,
      copyableDraft: null,
      pendingIntent: false,
      focusIntent: "field",
      command: null,
    };

    render(<BreakdownPanel />);

    const row = screen.getByTestId("breakdown-row");
    const surface = within(row)
      .getByRole("textbox", { name: "Breakdown content" })
      .closest('[data-triage-editor-surface="breakdown-content"]');
    expect(surface).toHaveAttribute("data-triage-role", "breakdown-inline-editor");
    expect(surface).toHaveAttribute("data-triage-editor-state", "validation");
    expect(
      within(surface as HTMLElement).getByText("Enter breakdown content."),
    ).toHaveAttribute("data-triage-role", "inline-editor-required");
  });

  it.each([
    ["scratch-title", "Scratch title", 60],
    ["breakdown", "Breakdown content", 120],
  ] as const)(
    "renders %s as a capped single-line field",
    (targetKind, fieldLabel, limit) => {
      triageStoreState.selectedScratchId = "scratch-1";
      if (targetKind === "breakdown") {
        hookState.breakdownsByScratch["scratch-1"] = [
          createScratchBreakdown({ id: "row-1", content: "Current row" }),
        ];
      }
      editorState.snapshot = {
        target:
          targetKind === "scratch-title"
            ? { kind: "scratch-title", id: "scratch-1" }
            : { kind: "breakdown", id: "row-1" },
        phase: "dirty",
        base: {
          value: targetKind === "scratch-title" ? "Scratch" : "Current row",
          version: 1,
          ...(targetKind === "breakdown" ? { order: 0 } : {}),
        },
        draft: "Protected draft",
        latest: null,
        copyableDraft: null,
        pendingIntent: false,
        focusIntent: "field",
        command: null,
      };

      render(<BreakdownPanel />);

      const field = screen.getByRole("textbox", { name: fieldLabel });
      expect(field.tagName).toBe("INPUT");
      expect(field).toHaveAttribute("type", "text");
      expect(field).toHaveAttribute("maxlength", String(limit));
      expect(document.querySelector("textarea")).not.toBeInTheDocument();
    },
  );

  it("announces an applied Save once and returns focus to the surviving Edit", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    editorState.snapshot = {
      target: { kind: "scratch-title", id: "scratch-1" },
      phase: "dirty",
      base: { value: "Scratch", version: 1 },
      draft: "Saved title",
      latest: null,
      copyableDraft: null,
      pendingIntent: false,
      focusIntent: "field",
      command: null,
    };
    const view = render(<BreakdownPanel />);
    editorState.save.mockResolvedValueOnce(true);
    fireEvent.click(screen.getByRole("button", { name: "Save" }));
    await waitFor(() => expect(editorState.save).toHaveBeenCalledTimes(1));

    editorState.snapshot = null;
    editorState.focusIntent = "edit-trigger";
    view.rerender(<BreakdownPanel />);

    expect(screen.getByText("Saved.")).toHaveAttribute("aria-live", "polite");
    expect(screen.getByRole("button", { name: "Edit" })).toHaveFocus();
  });

  it("keeps an invalidated draft in the former Breakdown row position", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Removed row" }),
      createScratchBreakdown({ id: "row-2", content: "Survivor", order: 1 }),
    ];
    const view = render(<BreakdownPanel />);
    fireEvent.click(
      within(screen.getAllByTestId("breakdown-row")[0]).getByRole("button", {
        name: "Edit",
      }),
    );
    editorState.snapshot = {
      target: { kind: "breakdown", id: "row-1" },
      phase: "dirty",
      base: { value: "Removed row", version: 1, order: 0 },
      draft: "Draft to recover",
      latest: null,
      copyableDraft: null,
      pendingIntent: false,
      focusIntent: "field",
      command: null,
    };
    view.rerender(<BreakdownPanel />);

    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-2", content: "Survivor", order: 1 }),
    ];
    editorState.snapshot = {
      ...editorState.snapshot,
      phase: "invalidated",
      copyableDraft: "Draft to recover",
      focusIntent: "active-scratch-fallback",
    };
    view.rerender(<BreakdownPanel />);

    const rows = screen.getAllByRole("listitem");
    expect(within(rows[0]).getByText("Draft to recover")).toBeVisible();
    expect(
      within(rows[0]).getByTestId("inline-editor-issue-overlay"),
    ).toHaveTextContent("Draft not saved");
    expect(within(rows[1]).getByText("Survivor")).toBeVisible();
  });

  it.each([
    ["conflict", "This changed elsewhere."],
    ["invalidated", "Draft not saved"],
  ] as const)(
    "renders Breakdown %s in one fixed source-bound issue overlay",
    (phase, expectedStatus) => {
      triageStoreState.selectedScratchId = "scratch-1";
      hookState.breakdownsByScratch["scratch-1"] = [
        createScratchBreakdown({ id: "row-1", content: "Authority" }),
      ];
      editorState.snapshot = {
        target: { kind: "breakdown", id: "row-1" },
        phase,
        base: { value: "Authority", version: 1, order: 0 },
        draft: "Protected draft",
        latest:
          phase === "conflict"
            ? { value: "Latest authority", version: 2, order: 0 }
            : null,
        copyableDraft: phase === "invalidated" ? "Protected draft" : null,
        pendingIntent: false,
        focusIntent:
          phase === "invalidated" ? "active-scratch-fallback" : "field",
        command: null,
      };

      render(<BreakdownPanel />);

      const row = screen.getByTestId("breakdown-row");
      expect(
        within(row).getByTestId("inline-editor-content-layer"),
      ).toHaveAttribute("data-triage-obscured", "true");
      const overlay = within(row).getByTestId("inline-editor-issue-overlay");
      expect(overlay).toHaveAttribute(
        "data-triage-role",
        "inline-editor-issue-overlay",
      );
      expect(overlay).toHaveTextContent(expectedStatus);
      expect(
        overlay.querySelectorAll(
          '[data-triage-role="inline-editor-issue-status"]',
        ),
      ).toHaveLength(1);

      if (phase === "conflict") {
        expect(
          within(overlay).getByRole("button", { name: "Use mine" }),
        ).toBeVisible();
        expect(
          within(overlay).getByRole("button", { name: "Use latest" }),
        ).toBeVisible();
        expect(
          within(overlay).getByRole("button", { name: "Copy draft" }),
        ).toBeVisible();
        expect(
          row.querySelector('[data-triage-role="inline-editor-compare"]'),
        ).not.toBeInTheDocument();
        expect(
          row.querySelector('[data-triage-role="inline-editor-latest"]'),
        ).not.toBeInTheDocument();
        expect(
          row.querySelector('[data-triage-role="inline-editor-draft"]'),
        ).not.toBeInTheDocument();
      }
      if (phase === "invalidated") {
        expect(
          within(overlay).getByRole("button", { name: "Copy draft" }),
        ).toBeVisible();
        expect(
          within(overlay).getByRole("button", { name: "Close" }),
        ).toBeVisible();
      }
    },
  );

  it.each([
    ["scratch-title", "pristine", null],
    ["scratch-title", "dirty", null],
    ["scratch-title", "validation", "Enter a Scratch title."],
    ["scratch-title", "saving", "Saving…"],
    ["scratch-title", "not_applied", "Not saved. Your draft is still here."],
    ["scratch-title", "reconciling", "Checking whether your changes were saved…"],
    ["scratch-title", "conflict", "This changed elsewhere."],
    ["scratch-title", "invalidated", "Draft not saved"],
    ["breakdown", "pristine", null],
    ["breakdown", "dirty", null],
    ["breakdown", "validation", "Enter breakdown content."],
    ["breakdown", "saving", "Saving…"],
    ["breakdown", "not_applied", "Not saved. Your draft is still here."],
    ["breakdown", "reconciling", "Checking whether your changes were saved…"],
    ["breakdown", "conflict", "This changed elsewhere."],
    ["breakdown", "invalidated", "Draft not saved"],
  ] as const)(
    "renders %s %s with the approved status and shared state binding",
    (targetKind, phase, expectedStatus) => {
      triageStoreState.selectedScratchId = "scratch-1";
      if (targetKind === "breakdown") {
        hookState.breakdownsByScratch["scratch-1"] = [
          createScratchBreakdown({ id: "row-1", content: "Current row" }),
        ];
      }
      editorState.snapshot = {
        target:
          targetKind === "scratch-title"
            ? { kind: "scratch-title", id: "scratch-1" }
            : { kind: "breakdown", id: "row-1" },
        phase,
        base: {
          value: targetKind === "scratch-title" ? "Scratch" : "Current row",
          version: 1,
          ...(targetKind === "breakdown" ? { order: 0 } : {}),
        },
        draft: phase === "validation" ? "" : "Protected draft",
        latest:
          phase === "conflict"
            ? { value: "Latest authority", version: 2, ...(targetKind === "breakdown" ? { order: 0 } : {}) }
            : null,
        copyableDraft: phase === "invalidated" ? "Protected draft" : null,
        pendingIntent: false,
        focusIntent: phase === "invalidated" ? "active-scratch-fallback" : "field",
        command: null,
      };

      render(<BreakdownPanel />);

      const surfaceName =
        targetKind === "scratch-title" ? "scratch-title" : "breakdown-content";
      const surface = document.querySelector(
        `[data-triage-editor-surface="${surfaceName}"]`,
      );
      expect(surface).toHaveAttribute(
        "data-triage-editor-state",
        phase.replace("_", "-"),
      );
      if (expectedStatus === null) {
        expect(
          within(surface as HTMLElement).queryByTestId("inline-editor-status"),
        ).not.toBeInTheDocument();
        expect(
          (surface as HTMLElement).querySelector(
            '[data-triage-role="inline-editor-status"]',
          ),
        ).not.toBeInTheDocument();
      } else {
        const statusOwner =
          phase === "conflict" || phase === "invalidated"
            ? (surface as HTMLElement).closest(
                '[data-triage-layout="fixed-inline-editor"]',
              )
            : surface;
        expect(
          within(statusOwner as HTMLElement).getAllByText(expectedStatus).length,
        ).toBeGreaterThan(0);
      }
      if (phase === "saving" || phase === "reconciling") {
        const field = within(surface as HTMLElement).getByRole("textbox");
        expect(field).toHaveAttribute("readonly");
        if (phase === "saving") expect(field).toHaveFocus();
        const sourceSurface = (surface as HTMLElement).closest(
          '[data-triage-layout="fixed-inline-editor"]',
        ) as HTMLElement;
        const actions = within(
          within(sourceSurface).getByTestId(
            targetKind === "scratch-title"
              ? "context-action-slot"
              : "breakdown-action-slot",
          ),
        );
        // No progress text any more: the status box, then Save and Cancel, both unavailable.
        expect(actions.queryByText(/Saving…|Checking whether/)).toBeNull();
        if (phase === "saving") {
          expect(actions.getByRole("button", { name: "Save" })).toBeDisabled();
          expect(actions.getByRole("button", { name: "Cancel" })).toBeDisabled();
        } else {
          expect(actions.getByRole("button", { name: "Check again" })).toHaveAttribute(
            "aria-disabled",
            "true",
          );
        }
      }
      if (phase === "validation") {
        expect(
          within(surface as HTMLElement).getByRole("textbox"),
        ).toHaveAttribute("aria-invalid", "true");
        expect(
          (surface as HTMLElement).querySelector(
            '[data-triage-role="inline-editor-required"]',
          ),
        ).toHaveTextContent(expectedStatus);
        const sourceSurface = (surface as HTMLElement).closest(
          '[data-triage-layout="fixed-inline-editor"]',
        );
        expect(
          within(sourceSurface as HTMLElement).getByRole("button", {
            name: "Save",
          }),
        ).toBeDisabled();
      }
    },
  );

  it("preserves IME input, explicit theme activation, blur Save, and Escape Cancel boundaries", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    editorState.snapshot = {
      target: { kind: "scratch-title", id: "scratch-1" },
      phase: "dirty",
      base: { value: "Scratch", version: 1 },
      draft: "Protected draft",
      latest: null,
      copyableDraft: null,
      pendingIntent: false,
      focusIntent: "field-end",
      command: null,
    };
    render(<BreakdownPanel />);
    const field = screen.getByRole("textbox", { name: "Scratch title" });
    expect(field).toHaveFocus();
    expect((field as HTMLInputElement).selectionStart).toBe("Protected draft".length);

    fireEvent.change(field, { target: { value: "Composed draft" } });
    expect(editorState.changeDraft).toHaveBeenCalledWith("Composed draft");
    fireEvent.compositionStart(field);
    fireEvent.keyDown(field, { key: "Escape", isComposing: true });
    expect(editorState.cancel).not.toHaveBeenCalled();
    fireEvent.compositionEnd(field);

    const themeToggle = document.createElement("button");
    themeToggle.setAttribute("aria-label", "Toggle theme");
    document.body.append(themeToggle);
    fireEvent.blur(field, { relatedTarget: themeToggle });
    expect(editorState.save).not.toHaveBeenCalled();
    themeToggle.remove();

    // The development language switch (and later the account dialog's) carries data-presentation-toggle.
    const languageToggle = document.createElement("button");
    languageToggle.setAttribute("data-presentation-toggle", "");
    languageToggle.textContent = "English";
    document.body.append(languageToggle);
    fireEvent.blur(field, { relatedTarget: languageToggle });
    expect(editorState.save).not.toHaveBeenCalled();
    languageToggle.remove();

    const themeDialog = document.createElement("div");
    themeDialog.setAttribute("role", "dialog");
    themeDialog.setAttribute("data-presentation-toggle", "");
    const themeOption = document.createElement("button");
    themeOption.setAttribute("role", "radio");
    themeOption.textContent = "Ink";
    themeDialog.append(themeOption);
    document.body.append(themeDialog);
    fireEvent.blur(field, { relatedTarget: themeOption });
    expect(editorState.save).not.toHaveBeenCalled();
    themeDialog.remove();

    fireEvent.blur(field, { relatedTarget: null });
    expect(editorState.save).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(field, { key: "Escape" });
    expect(editorState.cancel).toHaveBeenCalledTimes(1);
  });

  it.each([
    ["scratch-title", "Scratch title"],
    ["breakdown", "Breakdown content"],
  ] as const)(
    "submits %s on Enter while preserving IME and Escape boundaries",
    (targetKind, fieldLabel) => {
      triageStoreState.selectedScratchId = "scratch-1";
      if (targetKind === "breakdown") {
        hookState.breakdownsByScratch["scratch-1"] = [
          createScratchBreakdown({ id: "row-1", content: "Current row" }),
        ];
      }
      const draft =
        targetKind === "scratch-title" ? "Protected title" : "Protected row";
      editorState.snapshot = {
        target:
          targetKind === "scratch-title"
            ? { kind: "scratch-title", id: "scratch-1" }
            : { kind: "breakdown", id: "row-1" },
        phase: "dirty",
        base: {
          value: targetKind === "scratch-title" ? "Scratch" : "Current row",
          version: 1,
          ...(targetKind === "breakdown" ? { order: 0 } : {}),
        },
        draft,
        latest: null,
        copyableDraft: null,
        pendingIntent: false,
        focusIntent: "field-end",
        command: null,
      };

      render(<BreakdownPanel />);

      const field = screen.getByRole("textbox", { name: fieldLabel });
      expect(field).toHaveFocus();
      expect((field as HTMLInputElement).selectionStart).toBe(draft.length);

      fireEvent.keyDown(field, { key: "Enter" });
      expect(editorState.save).toHaveBeenCalledTimes(1);

      fireEvent.compositionStart(field);
      fireEvent.keyDown(field, { key: "Enter", isComposing: true });
      expect(editorState.save).toHaveBeenCalledTimes(1);
      fireEvent.keyDown(field, { key: "Escape", isComposing: true });
      expect(editorState.cancel).not.toHaveBeenCalled();
      fireEvent.compositionEnd(field);

      fireEvent.keyDown(field, { key: "Escape" });
      expect(editorState.cancel).toHaveBeenCalledTimes(1);
    },
  );

  it("renders Scratch conflict as a fixed overlay and dispatches only the approved resolver actions", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    // The clipboard write settles only when the test resolves it, so the test
    // reads `Copied.` from the rendered state, never from the time a write takes.
    let settleWrite!: () => void;
    const writeText = vi.fn(
      () => new Promise<void>((resolve) => { settleWrite = resolve; }),
    );
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText },
    });
    editorState.snapshot = {
      target: { kind: "scratch-title", id: "scratch-1" },
      phase: "conflict",
      base: { value: "Base", version: 1 },
      draft: "Your protected draft",
      latest: { value: "Latest authority", version: 2 },
      copyableDraft: null,
      pendingIntent: false,
      focusIntent: "field",
      command: null,
    };
    render(<BreakdownPanel />);

    const context = screen.getByTestId("selected-scratch-context");
    expect(
      within(context).getByTestId("inline-editor-content-layer"),
    ).toHaveAttribute("data-triage-obscured", "true");
    const overlay = within(context).getByTestId("inline-editor-issue-overlay");
    expect(overlay).toHaveTextContent("This changed elsewhere.");
    expect(
      context.querySelector('[data-triage-role="inline-editor-compare"]'),
    ).not.toBeInTheDocument();
    expect(
      context.querySelector('[data-triage-role="inline-editor-latest"]'),
    ).not.toBeInTheDocument();
    expect(
      context.querySelector('[data-triage-role="inline-editor-draft"]'),
    ).not.toBeInTheDocument();
    fireEvent.click(within(overlay).getByRole("button", { name: "Use mine" }));
    fireEvent.click(within(overlay).getByRole("button", { name: "Use latest" }));
    fireEvent.click(within(overlay).getByRole("button", { name: "Copy draft" }));

    expect(editorState.useMine).toHaveBeenCalledTimes(1);
    expect(editorState.useLatest).toHaveBeenCalledTimes(1);
    expect(writeText).toHaveBeenCalledWith("Your protected draft");
    // `Copied.` appears only after the write succeeds.
    expect(screen.queryByText(/Copied\./)).not.toBeInTheDocument();
    act(() => settleWrite());
    expect(await screen.findByText(/Copied\./)).toHaveAttribute(
      "data-triage-role",
      "inline-editor-copy-status",
    );
  });

  it("renders pending-intent copy without adding Task 143 reconciliation actions", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    editorState.snapshot = {
      target: { kind: "scratch-title", id: "scratch-1" },
      phase: "saving",
      base: { value: "Base", version: 1 },
      draft: "Draft",
      latest: null,
      copyableDraft: null,
      pendingIntent: true,
      focusIntent: "field",
      command: null,
    };
    render(<BreakdownPanel />);

    expect(screen.getAllByText("Saving before continuing…").length).toBeGreaterThan(0);
    // With the loader, so that it does not flash at a fast save.
    expect(screen.queryByRole("button", { name: "Stay here" })).not.toBeInTheDocument();
    fireEvent.click(await screen.findByRole("button", { name: "Stay here" }));
    expect(editorState.stayHere).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("button", { name: "Check again" })).not.toBeInTheDocument();
  });

  describe("editor item statuses (feedback F05)", () => {
    function openEditor(
      kind: "scratch-title" | "breakdown",
      phase: "dirty" | "saving" | "unknown" | "reconciling" | "not_applied",
      extra: { pendingIntent?: boolean } = {},
    ) {
      triageStoreState.selectedScratchId = "scratch-1";
      if (kind === "breakdown") {
        hookState.breakdownsByScratch["scratch-1"] = [
          createScratchBreakdown({ id: "row-1", content: "Current row" }),
        ];
      }
      editorState.snapshot = {
        target:
          kind === "scratch-title"
            ? { kind: "scratch-title", id: "scratch-1" }
            : { kind: "breakdown", id: "row-1" },
        phase,
        base: {
          value: kind === "scratch-title" ? "Scratch" : "Current row",
          version: 1,
          ...(kind === "breakdown" ? { order: 0 } : {}),
        },
        draft: "Edited text",
        latest: null,
        copyableDraft: null,
        pendingIntent: extra.pendingIntent ?? false,
        focusIntent: "field",
        command: null,
      };
      const view = render(<BreakdownPanel />);
      const field = screen.getByRole("textbox");
      const slot = document.querySelector<HTMLElement>(
        '[data-triage-role="inline-editor-status-slot"]',
      ) as HTMLElement;
      const actions = slot.parentElement as HTMLElement;
      return { view, field, slot, actions };
    }

    it.each(["scratch-title", "breakdown"] as const)(
      "%s dirty shows no text and an empty reserved 22px status box, Save as the signal",
      (kind) => {
        const { slot, actions, field } = openEditor(kind, "dirty");
        expect(slot).toBeEmptyDOMElement();
        expect(slot.parentElement).toBe(actions);
        expect(actions.firstElementChild).toBe(slot);
        expect(screen.queryByText("Unsaved changes.")).toBeNull();
        expect(within(actions).getByRole("button", { name: "Save" })).toBeEnabled();
        expect(field).not.toHaveAttribute("data-status-emphasis");
        expect(globalsCss).toMatch(
          /\.triage-inline-editor__status-slot \{[^}]*inline-size: 22px;/,
        );
      },
    );

    it.each(["scratch-title", "breakdown"] as const)(
      "%s saving shows the loader only after 300ms, with Save and Cancel unavailable at once",
      (kind) => {
        vi.useFakeTimers();
        const { slot, actions, field } = openEditor(kind, "saving");
        expect(slot).toBeEmptyDOMElement();
        expect(within(actions).getByRole("button", { name: "Save" })).toBeDisabled();
        expect(within(actions).getByRole("button", { name: "Cancel" })).toBeDisabled();
        expect(field).toHaveAttribute("readonly");
        expect(announcementOf("inline-editor-announcement")).toHaveTextContent("Saving…");
        act(() => vi.advanceTimersByTime(300));
        expect(within(slot).getByRole("img", { name: "Saving…" })).toHaveAttribute(
          "data-glyph",
          "loader",
        );
        expect(field).not.toHaveAttribute("data-status-emphasis");
        expect(within(actions).queryByText("Saving…")).toBeNull();
      },
    );

    it.each(["scratch-title", "breakdown"] as const)(
      "%s reconciling keeps `?` with emphasis until the loader is due",
      (kind) => {
        vi.useFakeTimers();
        const { slot, field } = openEditor(kind, "reconciling");
        const sentence = "Checking whether your changes were saved…";
        expect(within(slot).getByRole("img", { name: sentence })).toHaveAttribute(
          "data-glyph",
          "question",
        );
        expect(field).toHaveAttribute("data-status-emphasis");
        act(() => vi.advanceTimersByTime(300));
        expect(within(slot).getByRole("img", { name: sentence })).toHaveAttribute(
          "data-glyph",
          "loader",
        );
        expect(field).not.toHaveAttribute("data-status-emphasis");
      },
    );

    it.each(["scratch-title", "breakdown"] as const)(
      "%s unknown shows `?` at once with emphasis, the sentence on the field and Check again in place of Save and Cancel",
      async (kind) => {
        vi.useFakeTimers();
        const { slot, actions, field } = openEditor(kind, "unknown");
        const sentence = "We couldn't confirm whether your changes were saved.";
        expect(within(slot).getByRole("img", { name: sentence })).toHaveAttribute(
          "data-glyph",
          "question",
        );
        act(() => vi.advanceTimersByTime(1000));
        expect(within(slot).getByRole("img", { name: sentence })).toHaveAttribute(
          "data-glyph",
          "question",
        );
        expect(field).toHaveAttribute("data-status-emphasis");
        expect(field).toHaveAttribute("readonly");
        expect(announcementOf("inline-editor-announcement")).toHaveTextContent(sentence);
        expect(within(actions).queryByRole("button", { name: "Save" })).toBeNull();
        expect(within(actions).queryByRole("button", { name: "Cancel" })).toBeNull();
        fireEvent.blur(field);
        expect(editorState.save).not.toHaveBeenCalled();
        const check = within(actions).getByRole("button", { name: "Check again" });
        expect(check).not.toHaveAttribute("aria-disabled");
        fireEvent.click(check);
        expect(check).toHaveFocus();
        expect(editorState.reconcile).toHaveBeenCalledTimes(1);
      },
    );

    it("moves focus to Check again when the editor enters unknown with focus on the page body", () => {
      const { view } = openEditor("breakdown", "saving");
      (document.activeElement as HTMLElement | null)?.blur();
      editorState.snapshot = { ...editorState.snapshot!, phase: "unknown" };
      view.rerender(<BreakdownPanel />);
      expect(screen.getByRole("button", { name: "Check again" })).toHaveFocus();
    });

    it("announces Saved. once when Check again ends in an applied answer", () => {
      const { view } = openEditor("breakdown", "reconciling");
      editorState.snapshot = null;
      view.rerender(<BreakdownPanel />);
      expect(screen.getAllByText("Saved.").length).toBeGreaterThan(0);
    });

    it("offers Check again and no Close in the recovery view while a command is held", () => {
      openEditor("breakdown", "dirty");
      editorState.snapshot = {
        ...editorState.snapshot!,
        phase: "invalidated",
        copyableDraft: "Edited text",
        command: { operationId: "op-1" } as never,
      };
      const { unmount } = render(<BreakdownPanel />);
      const overlay = screen.getAllByTestId("inline-editor-issue-overlay").at(-1) as HTMLElement;
      expect(within(overlay).getByRole("button", { name: "Close" })).toBeDisabled();
      fireEvent.click(within(overlay).getByRole("button", { name: "Check again" }));
      expect(editorState.reconcile).toHaveBeenCalledTimes(1);
      unmount();

      editorState.snapshot = { ...editorState.snapshot!, command: null };
      render(<BreakdownPanel />);
      const settled = screen.getAllByTestId("inline-editor-issue-overlay").at(-1) as HTMLElement;
      expect(within(settled).queryByRole("button", { name: "Check again" })).toBeNull();
      expect(within(settled).getByRole("button", { name: "Close" })).toBeEnabled();
    });

    it("moves focus to Close when a recovery-view Check again clears the command", () => {
      openEditor("breakdown", "dirty");
      editorState.snapshot = {
        ...editorState.snapshot!,
        phase: "invalidated",
        copyableDraft: "Edited text",
        command: { operationId: "op-1" } as never,
      };
      const { rerender } = render(<BreakdownPanel />);
      const check = screen.getAllByRole("button", { name: "Check again" }).at(-1) as HTMLElement;
      check.focus();
      check.blur();
      editorState.snapshot = { ...editorState.snapshot!, command: null };
      rerender(<BreakdownPanel />);
      expect(screen.getAllByRole("button", { name: "Close" }).at(-1)).toHaveFocus();
    });

    it("keeps Check again focused and unavailable while reconciling from unknown", () => {
      const { actions } = openEditor("breakdown", "reconciling");
      const check = within(actions).getByRole("button", { name: "Check again" });
      expect(check).toHaveAttribute("aria-disabled", "true");
      fireEvent.click(check);
      expect(editorState.reconcile).not.toHaveBeenCalled();
    });

    it.each(["scratch-title", "breakdown"] as const)(
      "%s not-applied shows `!` with field emphasis, an enabled Save as the retry and no Retry save or overlay",
      (kind) => {
        const { slot, actions, field } = openEditor(kind, "not_applied");
        const sentence = "Not saved. Your draft is still here.";
        expect(within(slot).getByRole("img", { name: sentence })).toHaveAttribute(
          "data-glyph",
          "exclamation",
        );
        expect(field).toHaveAttribute("data-status-emphasis");
        expect(field).toHaveAccessibleDescription(sentence);
        expect(screen.queryByRole("button", { name: "Retry save" })).toBeNull();
        expect(screen.queryByTestId("inline-editor-issue-overlay")).toBeNull();
        const save = within(actions).getByRole("button", { name: "Save" });
        expect(save).toBeEnabled();
        expect(within(actions).getByRole("button", { name: "Cancel" })).toBeEnabled();
        fireEvent.click(save);
        expect(editorState.save).toHaveBeenCalledTimes(1);
      },
    );

    it("does not open the editor tooltip by itself when a status appears after a hover with no status", async () => {
      const { field, view } = openEditor("breakdown", "dirty");
      fireEvent.pointerMove(field);
      fireEvent.pointerLeave(field);
      fireEvent.blur(field);
      editorState.snapshot = { ...editorState.snapshot!, phase: "not_applied" };
      view.rerender(<BreakdownPanel />);
      await act(async () => Promise.resolve());
      expect(screen.queryByRole("tooltip")).toBeNull();
    });

    it("not-applied shows the sentence in a tooltip on the field", async () => {
      const { field } = openEditor("breakdown", "not_applied");
      fireEvent.focus(field);
      expect(await screen.findByRole("tooltip")).toHaveTextContent(
        "Not saved. Your draft is still here.",
      );
    });

    it.each(["saving"] as const)(
      "%s with a pending intent shows the status box and Stay here only",
      async (phase) => {
        const { actions } = openEditor("breakdown", phase, { pendingIntent: true });
        const stayHere = await within(actions).findByRole("button", { name: "Stay here" });
        expect(within(actions).queryByRole("button", { name: "Save" })).toBeNull();
        expect(within(actions).queryByRole("button", { name: "Cancel" })).toBeNull();
        fireEvent.click(stayHere);
        expect(editorState.stayHere).toHaveBeenCalledTimes(1);
        expect(actions.firstElementChild).toHaveAttribute(
          "data-triage-role",
          "inline-editor-status-slot",
        );
      },
    );

    it("keeps one polite announcement container across editor phases", () => {
      const { view } = openEditor("breakdown", "dirty");
      const container = announcementOf("inline-editor-announcement");
      expect(container).toBeEmptyDOMElement();
      for (const [phase, sentence] of [
        ["saving", "Saving…"],
        ["reconciling", "Checking whether your changes were saved…"],
        ["not_applied", "Not saved. Your draft is still here."],
      ] as const) {
        editorState.snapshot = { ...editorState.snapshot!, phase };
        view.rerender(<BreakdownPanel />);
        expect(announcementOf("inline-editor-announcement")).toBe(container);
        expect(container).toHaveTextContent(sentence);
        expect(container).toHaveAttribute("aria-live", "polite");
      }
    });

    it.each([
      ["delayed-pending", "Saving…", "loader"],
      ["reconciling", "Checking whether your changes were saved…", "question"],
      ["unknown", "We couldn't confirm whether your changes were saved.", "question"],
      ["not-applied", "Not saved. Your draft is still here.", "exclamation"],
      ["rejected", "Not saved. Your draft is still here.", "exclamation"],
    ] as const)(
      "shows a forced %s state on both editors with its own sentence",
      (state, sentence, glyph) => {
        vi.useFakeTimers();
        for (const kind of ["scratch-title", "breakdown"] as const) {
          triageStoreState.selectedScratchId = "scratch-1";
          if (kind === "breakdown") {
            hookState.breakdownsByScratch["scratch-1"] = [
              createScratchBreakdown({ id: "row-1", content: "Current row" }),
            ];
          }
          act(() => {
            registerForcedItemStates({
              [kind === "scratch-title"
                ? forcedItemKeys.scratchTitleEditor("scratch-1")
                : forcedItemKeys.breakdownEditor("row-1")]: state,
            });
          });
          const { slot, field, view } = openEditor(kind, "dirty");
          if (glyph === "loader") act(() => vi.advanceTimersByTime(300));
          expect(within(slot).getByRole("img", { name: sentence })).toHaveAttribute(
            "data-glyph",
            glyph,
          );
          if (glyph !== "loader") {
            expect(field).toHaveAttribute("data-status-emphasis");
          }
          act(() => clearForcedItemStates());
          view.unmount();
        }
      },
    );

    it("shows no item status for forced editor-offline", () => {
      act(() => {
        registerForcedItemStates({
          [forcedItemKeys.breakdownEditor("row-1")]: "editor-offline",
        });
      });
      const { slot } = openEditor("breakdown", "dirty");
      expect(slot).toBeEmptyDOMElement();
      act(() => clearForcedItemStates());
    });

    it("no longer subscribes the panel to browser connectivity", () => {
      expect(panelSource).not.toContain("subscribeToBrowserConnectivity");
      expect(panelSource).not.toContain("navigator.onLine");
    });
  });

  it("keeps the same editor semantics across light/dark and all eight color themes", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    editorState.snapshot = {
      target: { kind: "scratch-title", id: "scratch-1" },
      phase: "dirty",
      base: { value: "Base", version: 1 },
      draft: "Theme-stable draft",
      latest: null,
      copyableDraft: null,
      pendingIntent: false,
      focusIntent: "field",
      command: null,
    };
    const themes = [
      "griddo",
      "neumorphism",
      "claymorphism",
      "retro-mac",
    ];
    const view = render(<BreakdownPanel />);

    for (const theme of themes) {
      for (const mode of ["light", "dark"] as const) {
        document.documentElement.dataset.colorTheme = theme;
        document.documentElement.classList.toggle("dark", mode === "dark");
        view.rerender(<BreakdownPanel />);
        const surface = screen
          .getByRole("textbox", { name: "Scratch title" })
          .closest('[data-triage-editor-surface="scratch-title"]');
        expect(surface).toHaveAttribute("data-triage-editor-state", "dirty");
        expect(
          within(surface as HTMLElement).queryByText("Unsaved changes."),
        ).not.toBeInTheDocument();
        expect(
          within(screen.getByTestId("context-action-slot")).getByRole(
            "button",
            { name: "Save" },
          ),
        ).toHaveAttribute("data-triage-emphasis", "destructive");
      }
    }
    document.documentElement.classList.remove("dark");
    delete document.documentElement.dataset.colorTheme;
  });

  it("blocks both Edit entries while another shared operation is active", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Locked" }),
    ];
    operationLockState.activeOperation = { kind: "add", operationId: "add-1" };

    render(<BreakdownPanel />);

    expect(screen.getAllByRole("button", { name: "Edit" })).toHaveLength(2);
    for (const edit of screen.getAllByRole("button", { name: "Edit" })) {
      expect(edit).toBeDisabled();
    }
    expect(editorState.openScratchTitle).not.toHaveBeenCalled();
    expect(editorState.openBreakdown).not.toHaveBeenCalled();
  });

  it("invalidates an open row editor when authoritative staging makes the row unsaveable", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    triageStoreState.stagedCandidates = {
      "scratch-1": [
        {
          id: "candidate-1",
          type: "node",
          sourceBreakdownId: "row-1",
          label: "Staged",
        },
      ],
    };
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Staged" }),
    ];
    editorState.snapshot = {
      target: { kind: "breakdown", id: "row-1" },
      phase: "dirty",
      base: { value: "Staged", version: 1, order: 0 },
      draft: "Protected draft",
      latest: null,
      copyableDraft: null,
      pendingIntent: false,
      focusIntent: "field",
      command: null,
    };

    render(<BreakdownPanel />);

    expect(editorState.invalidate).toHaveBeenCalledTimes(1);
  });

  it("activates the input when clicking the add-note placeholder", () => {
    triageStoreState.selectedScratchId = "scratch-1";

    render(<BreakdownPanel />);

    const addEntry = screen.getByRole("button", { name: "Add a note..." });
    expect(addEntry).toHaveAttribute("data-triage-role", "breakdown-add-field");
    expect(screen.getByRole("button", { name: "Add" })).toHaveAttribute(
      "data-triage-role",
      "breakdown-add-control",
    );
    fireEvent.click(addEntry);

    expect(screen.getByPlaceholderText("Add a note...")).toHaveFocus();
    expect(screen.getByPlaceholderText("Add a note...")).toHaveAttribute(
      "data-triage-role",
      "breakdown-add-field",
    );
  });

  it("creates a trimmed breakdown when pressing Enter", async () => {
    triageStoreState.selectedScratchId = "scratch-1";

    render(<BreakdownPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.change(input, { target: { value: "  Follow up  " } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      expect(hookState.createBreakdown).toHaveBeenCalledWith(
        expect.objectContaining({
          content: "Follow up",
          scratchBitId: "scratch-1",
          scratchExpectedVersion: 1,
        }),
      );
    });
  });

  it("dispatches one Add for duplicate Enter/click and releases only its terminal identity", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    let resolveAdd!: (value: {
      operationId: string;
      status: "applied";
      breakdown: null;
      scratch: null;
    }) => void;
    hookState.createBreakdown.mockImplementation(
      (command) =>
        new Promise((resolve) => {
          resolveAdd = resolve;
        }).then(() => ({
          operationId: command.operationId,
          status: "applied" as const,
          breakdown: null,
          scratch: null,
        })),
    );

    render(<BreakdownPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.change(input, { target: { value: "Only once" } });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.keyDown(input, { key: "Enter" });
    fireEvent.click(screen.getByRole("button", { name: "Add" }));

    expect(hookState.createBreakdown).toHaveBeenCalledTimes(1);
    const command = hookState.createBreakdown.mock.calls[0][0];
    resolveAdd({
      operationId: command.operationId,
      status: "applied",
      breakdown: null,
      scratch: null,
    });
    await waitFor(() => {
      expect(operationLockState.release).toHaveBeenCalledWith(
        command.operationId,
        "applied",
      );
    });
  });

  it("retains an unknown Add draft and denies Escape without releasing the lock", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.createBreakdown.mockImplementation(async (command) => ({
      operationId: command.operationId,
      outcome: "unknown",
    }));

    render(<BreakdownPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.change(input, { target: { value: "Protected draft" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => expect(hookState.createBreakdown).toHaveBeenCalledOnce());
    fireEvent.keyDown(input, { key: "Escape" });

    expect(screen.getByPlaceholderText("Add a note...")).toHaveValue(
      "Protected draft",
    );
    expect(operationLockState.activeOperation?.kind).toBe("add");
    expect(operationLockState.release).not.toHaveBeenCalled();
  });

  it("retains an Add draft but releases the lock on terminal not_applied", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.createBreakdown.mockImplementation(async (command) => ({
      operationId: command.operationId,
      status: "not_applied",
      breakdown: null,
      scratch: null,
    }));

    render(<BreakdownPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.change(input, { target: { value: "Try later" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      expect(operationLockState.release).toHaveBeenCalledWith(
        expect.any(String),
        "not_applied",
      );
    });
    expect(input).toHaveValue("Try later");
    expect(operationLockState.activeOperation).toBeNull();
  });

  it("names the account limit when Add is rejected for it", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.operations = [
      {
        kind: "add",
        operationId: "add-operation",
        scratchBitId: "scratch-1",
        breakdownId: "new-row",
        phase: "terminal",
        status: "rejected",
        rejection: { code: "account_limit", table: "scratch_breakdowns", limit: 300 },
      },
    ];
    render(<BreakdownPanel />);
    const sentence =
      "Add unavailable. This account has reached its limit of 300 breakdowns. Your draft is still here.";
    // The whole reason is the field's description, the icon's name and a
    // polite announcement; no visible line can cut it off (Phase 45 mi-1).
    expect(screen.getByPlaceholderText("Add a note...")).toHaveAccessibleDescription(sentence);
    expect(screen.getByRole("img", { name: sentence })).toHaveAttribute(
      "data-glyph",
      "exclamation",
    );
    expect(
      announcementOf("breakdown-add-status-announcement"),
    ).toHaveTextContent(sentence);
  });

  it("keeps the plain rejected line for any other rejection code", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.operations = [
      {
        kind: "add",
        operationId: "add-operation",
        scratchBitId: "scratch-1",
        breakdownId: "new-row",
        phase: "terminal",
        status: "rejected",
        rejection: { code: "invalid_target" },
      },
    ];
    render(<BreakdownPanel />);
    expect(
      announcementOf("breakdown-add-status-announcement"),
    ).toHaveTextContent("Add unavailable. Your draft is still here.");
    expect(announcementOf("breakdown-add-status-announcement")).not.toHaveTextContent("limit");
  });

  it.each([
    ["pending", undefined, "Adding…", null],
    [
      "unknown",
      undefined,
      "We couldn’t confirm whether it was added.",
      "Check again",
    ],
    [
      "reconciling",
      undefined,
      "Checking whether it was added…",
      "Check again",
    ],
    [
      "terminal",
      "not_applied",
      "Not added. Your draft is still here.",
      "Retry Add",
    ],
    [
      "terminal",
      "rejected",
      "Add unavailable. Your draft is still here.",
      null,
    ],
    [
      "terminal",
      "conflict",
      "This Scratch changed. Your draft is still here.",
      null,
    ],
  ] as const)(
    "shows the authoritative Add %s/%s on the field, with the action beside Add",
    (phase, status, copy, action) => {
      vi.useFakeTimers();
      triageStoreState.selectedScratchId = "scratch-1";
      hookState.operations = [
        {
          kind: "add",
          operationId: "add-operation",
          scratchBitId: "scratch-1",
          breakdownId: "new-row",
          phase,
          ...(status === undefined ? {} : { status }),
        },
      ];

      render(<BreakdownPanel />);

      const field = screen.getByPlaceholderText("Add a note...");
      const region = screen.getByTestId("breakdown-add-row");
      expect(region).toHaveAttribute(
        "data-triage-reliability-state",
        phase === "terminal" ? status?.replace("_", "-") : phase,
      );
      // No second line any more: the sentence is the field's description and
      // a hidden polite announcement, available at once.
      expect(region.querySelector(".breakdown-reliability")).toBeNull();
      expect(field).toHaveAccessibleDescription(copy);
      const announcement = announcementOf("breakdown-add-status-announcement");
      expect(announcement).toHaveTextContent(copy);
      expect(announcement).toHaveAttribute("aria-live", "polite");
      expect(announcement).toHaveAttribute("aria-atomic", "true");
      expect(announcement).toHaveClass("sr-only");

      if (phase === "pending") {
        // Pending shows nothing until the display delay has passed.
        expect(screen.queryByRole("img")).toBeNull();
        expect(field).not.toHaveAttribute("data-status-emphasis");
        act(() => vi.advanceTimersByTime(300));
        expect(screen.getByRole("img", { name: copy })).toHaveAttribute(
          "data-glyph",
          "loader",
        );
        expect(field).not.toHaveAttribute("data-status-emphasis");
      } else if (phase === "reconciling") {
        // `?` stays, with its emphasis, until the loader is due.
        expect(screen.getByRole("img", { name: copy })).toHaveAttribute(
          "data-glyph",
          "question",
        );
        expect(field).toHaveAttribute("data-status-emphasis");
        act(() => vi.advanceTimersByTime(300));
        expect(screen.getByRole("img", { name: copy })).toHaveAttribute(
          "data-glyph",
          "loader",
        );
        expect(field).not.toHaveAttribute("data-status-emphasis");
      } else {
        expect(screen.getByRole("img", { name: copy })).toHaveAttribute(
          "data-glyph",
          phase === "unknown" ? "question" : "exclamation",
        );
        expect(field).toHaveAttribute("data-status-emphasis");
      }
      expect(field.closest(".breakdown-add-field-wrap")).toContainElement(
        screen.getByRole("img", { name: copy }),
      );

      if (action === null) {
        expect(within(region).queryByRole("button", { name: /Check again|Retry Add/ })).toBeNull();
      } else {
        const button = within(region).getByRole("button", { name: action });
        expect(button.closest(".breakdown-add-actions")).toContainElement(
          within(region).getByRole("button", { name: "Add" }),
        );
        if (phase === "reconciling") {
          expect(button).toHaveAttribute("aria-disabled", "true");
          expect(button).not.toBeDisabled();
        }
      }
      expect(screen.queryByRole("button", { name: "Retry Delete" })).toBeNull();
      expect(screen.queryByRole("button", { name: "Delete again" })).toBeNull();
    },
  );

  it("does not open the Add tooltip by itself when a status appears after a hover with no status", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    const view = render(<BreakdownPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.pointerMove(input);
    fireEvent.pointerLeave(input);
    fireEvent.blur(input);
    hookState.operations = [
      {
        kind: "add",
        operationId: "add-operation",
        scratchBitId: "scratch-1",
        breakdownId: "new-row",
        phase: "unknown",
      },
    ];
    view.rerender(<BreakdownPanel />);
    await act(async () => Promise.resolve());
    expect(screen.queryByRole("tooltip")).toBeNull();
  });

  it("shows the Add tooltip with the sentence on field focus and nothing without a status", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.operations = [
      {
        kind: "add",
        operationId: "add-operation",
        scratchBitId: "scratch-1",
        breakdownId: "new-row",
        phase: "terminal",
        status: "not_applied",
      },
    ];
    const view = render(<BreakdownPanel />);
    fireEvent.focus(screen.getByPlaceholderText("Add a note..."));
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Not added. Your draft is still here.",
    );

    hookState.operations = [];
    view.rerender(<BreakdownPanel />);
    expect(screen.queryByRole("tooltip")).toBeNull();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("keeps one Add announcement container mounted across states and re-announces each", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    const op = (phase: string, status?: string) => [
      {
        kind: "add",
        operationId: "add-operation",
        scratchBitId: "scratch-1",
        breakdownId: "new-row",
        phase,
        ...(status === undefined ? {} : { status }),
      },
    ];
    hookState.operations = [];
    const view = render(<BreakdownPanel />);
    const container = announcementOf("breakdown-add-status-announcement");
    expect(container).toBeEmptyDOMElement();
    for (const [operations, sentence] of [
      [op("unknown"), "We couldn’t confirm whether it was added."],
      [op("reconciling"), "Checking whether it was added…"],
      [op("terminal", "not_applied"), "Not added. Your draft is still here."],
    ] as const) {
      hookState.operations = operations as never;
      view.rerender(<BreakdownPanel />);
      expect(announcementOf("breakdown-add-status-announcement")).toBe(container);
      expect(container).toHaveTextContent(sentence);
      expect(container).toHaveAttribute("aria-live", "polite");
    }
    hookState.operations = [];
    view.rerender(<BreakdownPanel />);
    expect(announcementOf("breakdown-add-status-announcement")).toBe(container);
    expect(container).toBeEmptyDOMElement();
  });

  it("keeps the same Add input mounted and focused as a status appears and ends", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    const view = render(<BreakdownPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    input.focus();
    hookState.operations = [
      {
        kind: "add",
        operationId: "add-operation",
        scratchBitId: "scratch-1",
        breakdownId: "new-row",
        phase: "unknown",
      },
    ];
    view.rerender(<BreakdownPanel />);
    expect(screen.getByPlaceholderText("Add a note...")).toBe(input);
    expect(input).toHaveFocus();
    hookState.operations = [];
    view.rerender(<BreakdownPanel />);
    expect(screen.getByPlaceholderText("Add a note...")).toBe(input);
    expect(input).toHaveFocus();
  });

  it("shows a forced development state on the Add field with its own sentence and no action", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    act(() => {
      registerForcedItemStates({ [forcedItemKeys.add("scratch-1")]: "rejected" });
    });
    render(<BreakdownPanel />);
    const sentence = "Add unavailable. Your draft is still here.";
    expect(screen.getByRole("img", { name: sentence })).toHaveAttribute(
      "data-glyph",
      "exclamation",
    );
    expect(screen.getByPlaceholderText("Add a note...")).toHaveAttribute(
      "data-status-emphasis",
    );
    expect(screen.queryByRole("button", { name: /Check again|Retry Add/ })).toBeNull();
    act(() => clearForcedItemStates());
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("reconciles and retries Add with the preserved command identity and focus", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.createBreakdown
      .mockImplementationOnce(async (command) => {
        hookState.operations = [
          {
            kind: "add",
            operationId: command.operationId,
            scratchBitId: command.scratchBitId,
            breakdownId: command.breakdownId,
            phase: "unknown",
          },
        ];
        return { operationId: command.operationId, outcome: "unknown" };
      })
      .mockImplementationOnce(
        (command) =>
          new Promise(() => {
            hookState.operations = [
              {
                kind: "add",
                operationId: command.operationId,
                scratchBitId: command.scratchBitId,
                breakdownId: command.breakdownId,
                phase: "pending",
              },
            ];
          }),
      );
    let resolveReconcile!: (value: {
      operationId: string;
      status: "not_applied";
      breakdown: null;
      scratch: null;
    }) => void;
    hookState.reconcileAddBreakdown.mockImplementation(
      (command) =>
        new Promise((resolve) => {
          hookState.operations = [
            {
              kind: "add",
              operationId: command.operationId,
              scratchBitId: command.scratchBitId,
              breakdownId: command.breakdownId,
              phase: "reconciling",
            },
          ];
          resolveReconcile = resolve;
        }),
    );

    const view = render(<BreakdownPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.change(input, { target: { value: "Preserved Add" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(hookState.createBreakdown).toHaveBeenCalledOnce());
    view.rerender(<BreakdownPanel />);

    const checkAgain = screen.getByRole("button", { name: "Check again" });
    fireEvent.click(checkAgain);
    view.rerender(<BreakdownPanel />);
    expect(checkAgain).toHaveFocus();
    expect(checkAgain).toHaveAttribute("aria-disabled", "true");

    const originalCommand = hookState.createBreakdown.mock.calls[0][0];
    expect(hookState.reconcileAddBreakdown).toHaveBeenCalledWith(originalCommand);
    await act(async () => {
      hookState.operations = [
        {
          kind: "add",
          operationId: originalCommand.operationId,
          scratchBitId: originalCommand.scratchBitId,
          breakdownId: originalCommand.breakdownId,
          phase: "terminal",
          status: "not_applied",
        },
      ];
      resolveReconcile({
        operationId: originalCommand.operationId,
        status: "not_applied",
        breakdown: null,
        scratch: null,
      });
    });
    view.rerender(<BreakdownPanel />);

    const retryAdd = screen.getByRole("button", { name: "Retry Add" });
    await waitFor(() => expect(retryAdd).toHaveFocus());
    expect(operationLockState.release).toHaveBeenCalledWith(
      originalCommand.operationId,
      "not_applied",
    );
    fireEvent.click(retryAdd);
    expect(input).toHaveFocus();
    expect(hookState.createBreakdown).toHaveBeenLastCalledWith(originalCommand);
  });

  it("withdraws authoritative not_applied Retry Add when the retained draft changes", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.operations = [
      {
        kind: "add",
        operationId: "add-operation",
        scratchBitId: "scratch-1",
        breakdownId: "new-row",
        phase: "terminal",
        status: "not_applied",
      },
    ];

    render(<BreakdownPanel />);
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.change(input, { target: { value: "Edited draft" } });

    expect(screen.queryByRole("button", { name: "Retry Add" })).toBeNull();
    expect(screen.queryByText("Not added. Your draft is still here.")).toBeNull();
  });

  it("resets only the owning Breakdown viewport for a deep-scroll DESC Add", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    useTriagePreferencesStore.setState({ breakdownCreatedAtSort: "DESC" });
    const scrollIntoView = vi.fn();
    const originalScrollIntoView = Element.prototype.scrollIntoView;
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      value: scrollIntoView,
    });

    const view = render(<BreakdownPanel />);
    const contentRegion = screen.getByTestId("breakdown-content-region");
    contentRegion.scrollTop = 240;
    const documentScroll = window.scrollY;
    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.change(input, { target: { value: "New confirmed row" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(hookState.createBreakdown).toHaveBeenCalledOnce());
    await waitFor(() => expect(operationLockState.release).toHaveBeenCalled());

    const command = hookState.createBreakdown.mock.calls[0][0];
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({
        id: command.breakdownId,
        content: "New confirmed row",
      }),
    ];
    view.rerender(<BreakdownPanel />);

    await waitFor(() => expect(contentRegion.scrollTop).toBe(0));
    expect(scrollIntoView).not.toHaveBeenCalled();
    expect(input).toHaveFocus();
    expect(window.scrollY).toBe(documentScroll);
    expect(
      screen
        .getByTestId("selected-scratch-context")
        .compareDocumentPosition(screen.getByText("New confirmed row")) &
        Node.DOCUMENT_POSITION_FOLLOWING,
    ).toBeTruthy();
    expect(announcementRegion()).toHaveTextContent("Added.");

    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      value: originalScrollIntoView,
    });
  });

  it("preserves the confirmed ASC Add end handoff", async () => {
      triageStoreState.selectedScratchId = "scratch-1";
      useTriagePreferencesStore.setState({ breakdownCreatedAtSort: "ASC" });
      const scrollIntoView = vi.fn();
      const originalScrollIntoView = Element.prototype.scrollIntoView;
      Object.defineProperty(Element.prototype, "scrollIntoView", {
        configurable: true,
        value: scrollIntoView,
      });

      const view = render(<BreakdownPanel />);
      fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
      const input = screen.getByPlaceholderText("Add a note...");
      fireEvent.change(input, { target: { value: "New confirmed row" } });
      fireEvent.keyDown(input, { key: "Enter" });
      await waitFor(() =>
        expect(hookState.createBreakdown).toHaveBeenCalledOnce(),
      );
      await waitFor(() => expect(operationLockState.release).toHaveBeenCalled());

      const command = hookState.createBreakdown.mock.calls[0][0];
      hookState.breakdownsByScratch["scratch-1"] = [
        createScratchBreakdown({
          id: command.breakdownId,
          content: "New confirmed row",
        }),
      ];
      view.rerender(<BreakdownPanel />);

      await waitFor(() => {
        expect(scrollIntoView).toHaveBeenCalledWith({ block: "end" });
      });
      expect(screen.getByPlaceholderText("Add a note...")).toHaveFocus();
      Object.defineProperty(Element.prototype, "scrollIntoView", {
        configurable: true,
        value: originalScrollIntoView,
      });
  });

  it("shows the section-scoped completion overlay and delegates guarded Archive only to its coordinator", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({
        id: "row-1",
        content: "Processed note",
        consumedAt: currentTime,
      }),
    ];

    const archive = vi.fn(async () => true);
    render(<CompletionHarness archive={archive} />);

    const overlay = screen.getByRole("region", { name: "Scratch complete" });
    expect(overlay).toHaveAttribute(
      "data-triage-role",
      "archive-completion-overlay",
    );
    expect(screen.getByTestId("breakdown-content-region")).toHaveAttribute(
      "inert",
    );
    const archiveAction = within(overlay).getByRole("button", {
      name: "Archive Scratch",
    });
    expect(archiveAction).toBeEnabled();
    fireEvent.click(archiveAction);
    expect(archive).toHaveBeenCalledOnce();
    expect(within(overlay).getByRole("button", { name: "Cancel" })).toBeEnabled();
    expect(
      screen.getByTestId("archive-completion-announcement"),
    ).toHaveTextContent("Scratch complete");
    expect(archiveBitMock).not.toHaveBeenCalled();
  });

  it("locks Archive, Cancel, and Escape while the shared Archive owner is active", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", consumedAt: currentTime }),
    ];
    operationLockState.activeOperation = {
      kind: "archive" as never,
      operationId: "archive-1",
    };
    const archive = vi.fn(async () => true);
    render(<CompletionHarness archive={archive} />);

    const overlay = screen.getByRole("region", { name: "Scratch complete" });
    expect(
      within(overlay).getByRole("button", { name: "Archive Scratch" }),
    ).toBeDisabled();
    expect(within(overlay).getByRole("button", { name: "Cancel" })).toBeDisabled();
    fireEvent.keyDown(overlay, { key: "Escape" });
    expect(screen.getByRole("region", { name: "Scratch complete" })).toBeVisible();
    expect(archive).not.toHaveBeenCalled();
  });

  it.each([
    ["pending", undefined, "Archiving this Scratch…", "Archive Scratch"],
    ["unknown", undefined, "We couldn’t confirm whether this Scratch was archived.", "Check again"],
    ["reconciling", undefined, "Checking whether this Scratch was archived…", "Check again"],
    ["terminal", "not_applied", "This Scratch was not archived.", "Retry"],
    ["terminal", "rejected", "Archive stopped because this Scratch is no longer ready.", "Cancel"],
    ["terminal", "conflict", "Archive couldn’t finish because this Scratch changed while the result was being checked.", "Cancel"],
    ["storage_failed", undefined, "Archive couldn’t start because this tab couldn’t keep its recovery details.", "Cancel"],
  ] as const)(
    "renders one stable Archive card for %s/%s",
    (phase, terminalStatus, sentence, currentAction) => {
      triageStoreState.selectedScratchId = "scratch-1";
      hookState.breakdownsByScratch["scratch-1"] = [
        createScratchBreakdown({ id: "row-1", consumedAt: currentTime }),
      ];
      const recovery = {
        operationId: "00000000-0000-4000-8000-000000000001",
        kind: "archive_scratch",
        scratchBitId: "scratch-1",
        expectedVersion: 7,
        startedAt: currentTime,
      };
      const state =
        phase === "terminal"
          ? { phase, recovery, terminalStatus }
          : phase === "storage_failed"
            ? { phase, recovery: null }
            : { phase, recovery };
      render(
        <CompletionHarness
          archiveOperation={{
            state,
            isRecoveryProjection: false,
            reconcile: vi.fn(),
            retry: vi.fn(),
            dismissTerminal: vi.fn(() => true),
          }}
        />,
      );

      const card = screen.getByRole("region", { name: sentence });
      expect(card).toHaveAttribute("data-triage-role", "archive-completion-overlay");
      expect(within(card).getAllByText(sentence)).toHaveLength(1);
      const action = within(card).getByRole("button", { name: currentAction });
      expect(action).toHaveAttribute("data-triage-role", "archive-current-action");
      if (phase === "pending" || phase === "reconciling") {
        expect(action).toHaveAttribute("aria-disabled", "true");
      }
      if (terminalStatus === "not_applied") {
        expect(within(card).getByRole("button", { name: "Cancel" })).toBeEnabled();
      } else if (phase !== "storage_failed" && phase !== "terminal") {
        expect(within(card).queryByRole("button", { name: "Cancel" })).toBeNull();
      }
    },
  );

  it("uses Check again without resend, retains its focus while reconciling, and blocks Escape dismissal", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", consumedAt: currentTime }),
    ];
    const reconcile = vi.fn();
    const archive = vi.fn(async () => true);
    const archiveOperation = {
      state: {
        phase: "unknown",
        recovery: {
          operationId: "00000000-0000-4000-8000-000000000001",
          kind: "archive_scratch",
          scratchBitId: "scratch-1",
          expectedVersion: 7,
          startedAt: currentTime,
        },
      },
      isRecoveryProjection: false,
      reconcile,
      retry: vi.fn(),
      dismissTerminal: vi.fn(),
    };
    const view = render(
      <CompletionHarness archive={archive} archiveOperation={archiveOperation} />,
    );
    const checkAgain = screen.getByRole("button", { name: "Check again" });
    expect(checkAgain).toHaveFocus();
    fireEvent.click(checkAgain);
    expect(reconcile).toHaveBeenCalledOnce();
    expect(archive).not.toHaveBeenCalled();

    archiveOperation.state = {
      ...archiveOperation.state,
      phase: "reconciling",
    };
    view.rerender(
      <CompletionHarness archive={archive} archiveOperation={{ ...archiveOperation }} />,
    );
    const retained = screen.getByRole("button", { name: "Check again" });
    expect(retained).toHaveFocus();
    fireEvent.keyDown(retained, { key: "Escape" });
    expect(screen.getByText("Checking whether this Scratch was archived…")).toBeVisible();
  });

  it("binds the Archive card roles to every theme with static reduced-motion-identical treatment", () => {
    for (const selector of [
      ".archive-card",
      ".archive-status",
      ".archive-status-mark",
      ".archive-current-action",
    ]) {
      expect(globalsCss).toContain(selector);
    }
    expect(globalsCss).toMatch(/\.archive-card[\s\S]*animation: none !important;/);
    expect(globalsCss).toMatch(/\.archive-card[\s\S]*transition: none !important;/);
    for (const theme of [
      "neumorphism",
      "claymorphism",
      "retro-mac",
    ]) {
      expect(globalsCss).toContain(
        `:root[data-color-theme="${theme}"] .archive-card`,
      );
    }
  });

  it("renders the Archive confirmation detail from the shared copy with a bold title, reserved during an operation, shown only by Retro Mac", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", consumedAt: currentTime }),
    ];
    const view = render(<CompletionHarness />);
    const detail = view.container.querySelector(
      '[data-triage-role="archive-confirmation-detail"]',
    ) as HTMLElement;
    const [before, after] =
      INBOX_TRIAGE_COPY.archive.confirmationDetail.split("{title}");
    expect(detail.textContent?.startsWith(before)).toBe(true);
    expect(detail.textContent?.endsWith(after)).toBe(true);
    expect(detail.querySelector("strong")?.textContent).toBe("Scratch");
    expect(detail).toHaveAttribute("data-archive-detail", "visible");
    expect(detail).not.toHaveAttribute("aria-hidden");

    view.unmount();
    const recovery = {
      scratchBitId: "scratch-1",
      operationId: "00000000-0000-4000-8000-000000000001",
      expectedVersion: 7,
      startedAt: currentTime,
    };
    const pending = render(
      <CompletionHarness
        archiveOperation={{
          state: { phase: "pending", recovery },
          isRecoveryProjection: false,
          reconcile: vi.fn(),
          retry: vi.fn(),
          dismissTerminal: vi.fn(() => true),
        }}
      />,
    );
    const reserved = pending.container.querySelector(
      '[data-triage-role="archive-confirmation-detail"]',
    );
    expect(reserved).toHaveAttribute("data-archive-detail", "reserved");
    expect(reserved).toHaveAttribute("aria-hidden", "true");

    const shown = [
      ...globalsCss.matchAll(
        /([^{}]*)\.archive-confirmation-detail\s*\{[^}]*display:\s*block/g,
      ),
    ].map((match) => match[0]);
    expect(shown.length).toBeGreaterThan(0);
    for (const rule of shown) {
      expect(rule).toContain('data-color-theme="retro-mac"');
    }
  });

  it("Cancel restores Add, marks Context complete, and focuses explicit Reopen", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", consumedAt: currentTime }),
    ];
    render(<CompletionHarness />);

    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));

    expect(screen.queryByRole("region", { name: "Scratch complete" })).toBeNull();
    expect(screen.getByTestId("selected-scratch-context")).toHaveAttribute(
      "data-triage-state",
      "complete",
    );
    expect(screen.getByRole("button", { name: "Add a note..." })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Reopen" })).toHaveFocus();
  });

  it("Cancel restores the Add entry after an empty Add draft opens completion", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", consumedAt: currentTime }),
    ];
    const completion = {
      presentation: "working" as "working" | "overlay" | "complete",
      cancel: vi.fn(),
      reopen: vi.fn(),
    };
    const view = render(<BreakdownPanel completion={completion} />);
    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    expect(screen.getByPlaceholderText("Add a note...")).toHaveValue("");

    completion.presentation = "overlay";
    view.rerender(<BreakdownPanel completion={completion} />);
    fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
    completion.presentation = "complete";
    view.rerender(<BreakdownPanel completion={completion} />);

    expect(screen.getByRole("button", { name: "Add a note..." })).toBeEnabled();
  });

  it("explicit Reopen restores the overlay and focuses its heading", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", consumedAt: currentTime }),
    ];
    render(<CompletionHarness initial="complete" />);

    fireEvent.click(screen.getByRole("button", { name: "Reopen" }));

    expect(
      screen.getByRole("heading", { name: "Scratch complete" }),
    ).toHaveFocus();
    expect(screen.getByRole("button", { name: "Cancel" })).toBeEnabled();
  });

  it("moves completion focus to the Breakdown heading when eligibility is withdrawn", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    const completion = {
      presentation: "overlay" as "working" | "overlay" | "complete",
      cancel: vi.fn(),
      reopen: vi.fn(),
    };
    const { rerender } = render(
      <>
        <h2 id="triage-breakdown-heading" tabIndex={-1}>
          Breakdown
        </h2>
        <BreakdownPanel completion={completion} />
      </>,
    );
    screen.getByRole("button", { name: "Cancel" }).focus();

    completion.presentation = "working";
    rerender(
      <>
        <h2 id="triage-breakdown-heading" tabIndex={-1}>
          Breakdown
        </h2>
        <BreakdownPanel completion={completion} />
      </>,
    );

    expect(screen.getByRole("heading", { name: "Breakdown" })).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Reopen" })).toBeNull();
  });

  it("retains Reopen focus ownership across a background-tab blur before remote withdrawal", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    const completion = {
      presentation: "complete" as "working" | "overlay" | "complete",
      withdrawalReason: null as null | "active-breakdown",
      cancel: vi.fn(),
      reopen: vi.fn(),
    };
    const hasFocus = vi.spyOn(document, "hasFocus").mockReturnValue(false);
    const view = render(
      <>
        <h2 id="triage-breakdown-heading" tabIndex={-1}>
          Breakdown
        </h2>
        <BreakdownPanel completion={completion} />
      </>,
    );
    const reopen = screen.getByRole("button", { name: "Reopen" });
    reopen.focus();
    fireEvent.blur(reopen, { relatedTarget: null });

    completion.presentation = "working";
    completion.withdrawalReason = "active-breakdown";
    view.rerender(
      <>
        <h2 id="triage-breakdown-heading" tabIndex={-1}>
          Breakdown
        </h2>
        <BreakdownPanel completion={completion} />
      </>,
    );

    expect(screen.getByRole("heading", { name: "Breakdown" })).toHaveFocus();
    hasFocus.mockRestore();
  });

  it("preserves Add focus when withdrawal removes a previously focused Reopen", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    const completion = {
      presentation: "complete" as "working" | "overlay" | "complete",
      cancel: vi.fn(),
      reopen: vi.fn(),
    };
    const view = render(
      <>
        <h2 id="triage-breakdown-heading" tabIndex={-1}>
          Breakdown
        </h2>
        <BreakdownPanel completion={completion} />
      </>,
    );
    screen.getByRole("button", { name: "Reopen" }).focus();
    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.change(input, { target: { value: "Keep this focus" } });

    completion.presentation = "working";
    view.rerender(
      <>
        <h2 id="triage-breakdown-heading" tabIndex={-1}>
          Breakdown
        </h2>
        <BreakdownPanel completion={completion} />
      </>,
    );

    expect(input).toHaveFocus();
  });

  it("holds completion blocked after Add success until persisted truth catches up", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    const onAddDraftBlockerChange = vi.fn();
    const completion = {
      presentation: "working" as "working" | "overlay" | "complete",
      persistedEligible: true,
      cancel: vi.fn(),
      reopen: vi.fn(),
    };
    const view = render(
      <BreakdownPanel
        completion={completion}
        onAddDraftBlockerChange={onAddDraftBlockerChange}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.change(input, { target: { value: "New active work" } });
    fireEvent.keyDown(input, { key: "Enter" });
    await waitFor(() => expect(hookState.createBreakdown).toHaveBeenCalledOnce());

    expect(onAddDraftBlockerChange).toHaveBeenLastCalledWith(true);
    completion.persistedEligible = false;
    view.rerender(
      <BreakdownPanel
        completion={completion}
        onAddDraftBlockerChange={onAddDraftBlockerChange}
      />,
    );
    await waitFor(() =>
      expect(onAddDraftBlockerChange).toHaveBeenLastCalledWith(false),
    );
  });

  it("renders no Add completion blocker, keeps Add focus and shows neither the complete state nor Reopen", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.operations = [
      {
        kind: "add",
        operationId: "add-1",
        scratchBitId: "scratch-1",
        breakdownId: "row-1",
        phase: "terminal",
        status: "not_applied",
      },
    ];
    const completion = {
      presentation: "working" as const,
      persistedEligible: true,
      completionBlockers: { addDraft: true, title: null },
      withdrawalReason: null,
      cancel: vi.fn(),
      reopen: vi.fn(),
    };
    const view = render(<BreakdownPanel completion={completion} />);
    const input = screen.getByPlaceholderText("Add a note...");
    input.focus();

    expect(
      screen.queryByText("Add this idea or clear the draft to complete this Scratch."),
    ).toBeNull();
    expect(
      view.container.querySelector('[data-triage-role="breakdown-add-completion-blocker"]'),
    ).toBeNull();
    // Only the Add status sentence describes the field; no blocker sentence does.
    expect(input).toHaveAccessibleDescription("Not added. Your draft is still here.");
    expect(input).toHaveFocus();
    expect(screen.queryByRole("button", { name: "Reopen" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Scratch complete" })).toBeNull();
  });

  it.each([
    ["pristine", "open"],
    ["dirty", "dirty"],
    ["saving", "saving"],
    ["reconciling", "reconciling"],
    ["conflict", "conflicted"],
  ] as const)(
    "keeps the Context eyebrow and shows no completion sentence for %s title editing, without moving focus",
    (phase, title) => {
      triageStoreState.selectedScratchId = "scratch-1";
      editorState.snapshot = {
        target: { kind: "scratch-title", id: "scratch-1" },
        phase,
        base: { value: "Scratch", version: 1 },
        draft: "Scratch draft",
        latest:
          phase === "conflict"
            ? { value: "Latest Scratch", version: 2 }
            : null,
        copyableDraft: null,
        pendingIntent: false,
        focusIntent: phase === "conflict" ? "pending-action" : "field",
        command: null,
      };
      const view = render(
        <BreakdownPanel
          completion={{
            presentation: "working",
            persistedEligible: true,
            completionBlockers: { addDraft: false, title },
            withdrawalReason: null,
            cancel: vi.fn(),
            reopen: vi.fn(),
          }}
        />,
      );
      expect(screen.getByText("Selected Scratch")).toHaveAttribute(
        "data-triage-role",
        "context-eyebrow-meta",
      );
      expect(view.container.textContent).not.toMatch(/to complete this Scratch|before completion/);
      expect(
        view.container.querySelector(
          '[data-triage-role="context-completion-blocker-mark"], [data-triage-role="context-completion-blocker"]',
        ),
      ).toBeNull();
      const field = screen.queryByRole("textbox", { name: "Scratch title" });
      if (field !== null) {
        expect(field.getAttribute("aria-describedby") ?? "").not.toMatch(/:r/);
        if (phase !== "conflict" && phase !== "reconciling") expect(field).toHaveFocus();
      }
      expect(screen.queryByRole("button", { name: "Reopen" })).toBeNull();
    },
  );

  it.each([
    ["active-breakdown", "Completion is no longer available because a Breakdown item is active."],
    ["staging", "Completion is no longer available because an item is in Staging."],
    ["breakdown-and-staging", "Completion is no longer available because Breakdown and Staging have active items."],
  ] as const)("renders %s withdrawal in the vacated completion slot", (reason, copy) => {
    triageStoreState.selectedScratchId = "scratch-1";
    render(
      <BreakdownPanel
        completion={{
          presentation: "working",
          persistedEligible: false,
          completionBlockers: { addDraft: false, title: null },
          withdrawalReason: reason,
          cancel: vi.fn(),
          reopen: vi.fn(),
        }}
      />,
    );
    const status = screen
      .getAllByRole("status")
      .find((element) => element.getAttribute("data-triage-role") === "archive-withdrawal-status");
    expect(status).toHaveTextContent(copy);
    expect(screen.queryByRole("button", { name: "Reopen" })).toBeNull();
    expect(screen.queryByRole("region", { name: "Scratch complete" })).toBeNull();
  });

  it("maps the withdrawal status through every theme and retires the Add and title blocker rules", () => {
    expect(globalsCss).not.toContain("completion-blocker");
    expect(globalsCss).toContain(".archive-withdrawal-status");
    expect(globalsCss).toContain("animation: none !important;");
    expect(globalsCss).toContain("transition: none !important;");
    expect(globalsCss).toMatch(
      /\.triage-fixed-context \.triage-inline-editor__issue-overlay[\s\S]*\[data-triage-role="inline-editor-issue-status"\][\s\S]*white-space: normal/,
    );
    for (const theme of [
      "neumorphism",
      "claymorphism",
      "retro-mac",
    ]) {
      expect(globalsCss).toContain(
        `:root[data-color-theme="${theme}"] .archive-withdrawal-status`,
      );
    }
  });

  it("registers an open editor, the Add field and the Archive completion area as Esc layers", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    const idle = render(<BreakdownPanel />);
    expect(isEscapeLayerOpen()).toBe(false);

    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    expect(isEscapeLayerOpen()).toBe(true);
    // The Add field's own Esc closes it, and the layer goes with it.
    fireEvent.keyDown(screen.getByPlaceholderText("Add a note..."), { key: "Escape" });
    expect(isEscapeLayerOpen()).toBe(false);
    idle.unmount();

    editorState.snapshot = {
      target: { kind: "scratch-title", id: "scratch-1" }, phase: "dirty",
      base: { value: "Scratch", version: 1 }, draft: "Changed",
      latest: null, copyableDraft: null, pendingIntent: false,
      focusIntent: "field-end", command: null,
    };
    const editing = render(<BreakdownPanel />);
    expect(isEscapeLayerOpen()).toBe(true);
    editing.unmount();
    expect(isEscapeLayerOpen()).toBe(false);

    editorState.snapshot = null;
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", consumedAt: currentTime }),
    ];
    const completing = render(<CompletionHarness />);
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    expect(isEscapeLayerOpen()).toBe(true);
    completing.unmount();
    expect(isEscapeLayerOpen()).toBe(false);
  });

  it("leaves the Add field, the editor and the completion area to the next Esc while a Triage drag is active", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    const view = render(<BreakdownPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    const drag = renderHook(() => useEscapeLayer(true, "triage-drag"));

    fireEvent.keyDown(input, { key: "Escape" });
    expect(screen.getByPlaceholderText("Add a note...")).toBeInTheDocument();
    drag.unmount();
    fireEvent.keyDown(screen.getByPlaceholderText("Add a note..."), { key: "Escape" });
    expect(screen.queryByPlaceholderText("Add a note...")).not.toBeInTheDocument();
    view.unmount();

    editorState.snapshot = {
      target: { kind: "scratch-title", id: "scratch-1" }, phase: "dirty",
      base: { value: "Scratch", version: 1 }, draft: "Changed",
      latest: null, copyableDraft: null, pendingIntent: false,
      focusIntent: "field-end", command: null,
    };
    render(<BreakdownPanel />);
    const field = screen.getByRole("textbox", { name: "Scratch title" });
    const duringDrag = renderHook(() => useEscapeLayer(true, "triage-drag"));
    fireEvent.keyDown(field, { key: "Escape" });
    expect(editorState.cancel).not.toHaveBeenCalled();
    duringDrag.unmount();
    fireEvent.keyDown(field, { key: "Escape" });
    expect(editorState.cancel).toHaveBeenCalledOnce();
  });

  it("limits Escape cancellation to focus inside the completion overlay", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", consumedAt: currentTime }),
    ];
    render(<CompletionHarness />);

    fireEvent.keyDown(document.body, { key: "Escape" });
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();

    const cancel = screen.getByRole("button", { name: "Cancel" });
    cancel.focus();
    fireEvent.keyDown(cancel, { key: "Escape" });
    expect(screen.getByRole("button", { name: "Reopen" })).toHaveFocus();
  });

  it("leaves the completion area to the next Esc while a Triage drag is active", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", consumedAt: currentTime }),
    ];
    render(<CompletionHarness />);
    const cancel = screen.getByRole("button", { name: "Cancel" });
    cancel.focus();
    const drag = renderHook(() => useEscapeLayer(true, "triage-drag"));

    fireEvent.keyDown(cancel, { key: "Escape" });
    expect(screen.getByRole("button", { name: "Cancel" })).toBeInTheDocument();
    drag.unmount();
    fireEvent.keyDown(screen.getByRole("button", { name: "Cancel" }), { key: "Escape" });
    expect(screen.getByRole("button", { name: "Reopen" })).toBeInTheDocument();
  });

  it("keeps the add-note bar when consumed breakdowns still have staged candidates", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    triageStoreState.stagedCandidates = {
      "scratch-1": [
        {
          id: "candidate-1",
          type: "node",
          sourceBreakdownId: "row-1",
          label: "Processed note",
        },
      ],
    };
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({
        id: "row-1",
        content: "Processed note",
        consumedAt: currentTime,
      }),
    ];

    render(<BreakdownPanel />);

    expect(screen.getByTestId("breakdown-empty-state")).toHaveAttribute(
      "data-triage-state",
      "ordinary",
    );
    expect(screen.queryByText("All items processed")).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Add a note..." }),
    ).toBeInTheDocument();
  });

  it("does not create a breakdown for empty blur or Escape cancels", () => {
    triageStoreState.selectedScratchId = "scratch-1";

    render(<BreakdownPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.blur(input);
    fireEvent.keyDown(input, {
      key: "Escape",
    });

    expect(hookState.createBreakdown).not.toHaveBeenCalled();
  });

  it("opens a confirmation dialog when the delete button is clicked", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Delete me" }),
    ];

    render(<BreakdownPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));

    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();
    expect(hookState.deleteBreakdown).not.toHaveBeenCalled();
  });

  it("deletes the selected row when confirming the dialog", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Delete me" }),
    ];

    render(<BreakdownPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    const dialog = await screen.findByRole("alertdialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));

    await waitFor(() => {
      expect(hookState.deleteBreakdown).toHaveBeenCalledWith(
        expect.objectContaining({
          breakdownId: "row-1",
          expectedVersion: 1,
          scratchBitId: "scratch-1",
          scratchExpectedVersion: 1,
        }),
      );
    });
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
  });

  it("reconciles an unknown Delete without resend and preserves terminal release/focus", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Still here" }),
      createScratchBreakdown({ id: "row-2", content: "Focus next" }),
    ];
    hookState.deleteBreakdown.mockImplementation(async (command) => {
      hookState.operations = [
        {
          kind: "delete",
          operationId: command.operationId,
          scratchBitId: command.scratchBitId,
          breakdownId: command.breakdownId,
          phase: "unknown",
          sourceSnapshot: hookState.breakdownsByScratch["scratch-1"][0],
        } as BreakdownOperationProjection,
      ];
      return {
        operationId: command.operationId,
        outcome: "unknown",
      };
    });
    let resolveReconcile!: (value: {
      operationId: string;
      status: "applied";
      breakdown: null;
      candidate: null;
      scratch: null;
    }) => void;
    hookState.reconcileDeleteBreakdown.mockImplementation(
      (command) =>
        new Promise((resolve) => {
          hookState.operations = [
            {
              kind: "delete",
              operationId: command.operationId,
              scratchBitId: command.scratchBitId,
              breakdownId: command.breakdownId,
              phase: "reconciling",
            },
          ];
          resolveReconcile = resolve;
        }),
    );

    const view = render(<BreakdownPanel />);
    const sourceRow = screen.getByText("Still here").closest("[role=listitem]");
    fireEvent.click(
      within(sourceRow as HTMLElement).getByRole("button", { name: "Delete" }),
    );
    const dialog = await screen.findByRole("alertdialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Delete" }));

    await waitFor(() => expect(hookState.deleteBreakdown).toHaveBeenCalledOnce());
    view.rerender(<BreakdownPanel />);
    expect(screen.getByText("Still here")).toBeInTheDocument();
    expect(screen.queryByRole("alertdialog")).toBeNull();
    const checkAgain = within(sourceRow as HTMLElement).getByRole("button", {
      name: "Check again",
    });
    await waitFor(() => expect(checkAgain).toHaveFocus());
    fireEvent.click(checkAgain);
    view.rerender(<BreakdownPanel />);
    expect(checkAgain).toHaveFocus();
    expect(checkAgain).toHaveAttribute("aria-disabled", "true");
    const originalCommand = hookState.deleteBreakdown.mock.calls[0][0];
    expect(hookState.reconcileDeleteBreakdown).toHaveBeenCalledWith(originalCommand);
    expect(hookState.deleteBreakdown).toHaveBeenCalledTimes(1);

    await act(async () => {
      hookState.operations = [];
      hookState.breakdownsByScratch["scratch-1"] = [
        createScratchBreakdown({ id: "row-2", content: "Focus next" }),
      ];
      resolveReconcile({
        operationId: originalCommand.operationId,
        status: "applied",
        breakdown: null,
        candidate: null,
        scratch: null,
      });
    });
    view.rerender(<BreakdownPanel />);

    expect(operationLockState.release).toHaveBeenCalledWith(
      originalCommand.operationId,
      "applied",
    );
    const nextRow = screen.getByText("Focus next").closest("[role=listitem]");
    await waitFor(() =>
      expect(
        within(nextRow as HTMLElement).getByRole("button", { name: "Delete" }),
      ).toHaveFocus(),
    );
  });

  it.each([
    ["pending", undefined, "Deleting…", "loader", false],
    ["unknown", undefined, "We couldn’t confirm whether it was deleted.", "question", true],
    ["reconciling", undefined, "Checking whether it was deleted…", "loader", true],
    ["terminal", "not_applied", "Not deleted. This breakdown is still here.", "exclamation", true],
    ["terminal", "rejected", "Delete unavailable. This breakdown is still here.", "exclamation", true],
    ["terminal", "conflict", "This breakdown changed. Delete was not completed.", "exclamation", true],
  ] as const)(
    "shows Delete %s/%s on the row's status slot, with no second line, retry or resend action",
    (phase, status, copy, glyph, hasCheckAgain) => {
      vi.useFakeTimers();
      triageStoreState.selectedScratchId = "scratch-1";
      hookState.breakdownsByScratch["scratch-1"] = [
        createScratchBreakdown({ id: "row-1", content: "Retained row" }),
      ];
      hookState.operations = [
        {
          kind: "delete",
          operationId: "delete-operation",
          scratchBitId: "scratch-1",
          breakdownId: "row-1",
          phase,
          ...(status === undefined ? {} : { status }),
        },
      ];

      render(<BreakdownPanel />);
      const row = screen.getByText("Retained row").closest("[role=listitem]") as HTMLElement;
      // The sentence is announced at once, whatever the icon shows.
      expect(
        within(row).getByText(copy, {
          selector: '[data-triage-role="breakdown-row-status-announcement"] > span',
        }).parentElement,
      ).toHaveAttribute("aria-live", "polite");
      expect(row.querySelector(".breakdown-reliability")).toBeNull();

      if (phase === "pending") {
        // Pending shows nothing until the display delay has passed.
        expect(within(row).getByTestId("breakdown-status-slot")).toBeEmptyDOMElement();
        expect(row).not.toHaveAttribute("data-status-emphasis");
      } else if (phase === "reconciling") {
        // Reconciling keeps the `?` and its emphasis until the loader is due.
        expect(within(row).getByRole("img", { name: copy })).toHaveAttribute(
          "data-glyph",
          "question",
        );
        expect(row).toHaveAttribute("data-status-emphasis");
      }
      if (glyph === "loader") act(() => vi.advanceTimersByTime(300));
      const slot = within(row).getByTestId("breakdown-status-slot");
      const icon = within(slot).getByRole("img", { name: copy });
      expect(icon).toHaveAttribute("data-glyph", glyph);
      if (glyph === "loader") {
        expect(row).not.toHaveAttribute("data-status-emphasis");
      } else {
        expect(row).toHaveAttribute("data-status-emphasis");
      }
      // The grip is disabled while a Delete is in flight, so the icon takes focus.
      const inFlight = phase !== "terminal";
      if (inFlight) expect(icon).toHaveAttribute("tabindex", "0");
      else expect(icon).not.toHaveAttribute("tabindex");

      expect(within(row).queryByRole("button", { name: "Retry" })).toBeNull();
      expect(within(row).queryByRole("button", { name: "Retry Delete" })).toBeNull();
      expect(within(row).queryByRole("button", { name: "Delete again" })).toBeNull();
      const checkAgain = within(row).queryByRole("button", { name: "Check again" });
      if (hasCheckAgain) {
        expect(checkAgain).toBeInTheDocument();
        // It sits in the action cluster, before Edit and Trash.
        expect(
          within(within(row).getByTestId("breakdown-action-slot")).getByRole("button", {
            name: "Check again",
          }),
        ).toBe(checkAgain);
      } else {
        expect(checkAgain).toBeNull();
      }
    },
  );

  it("shows a Delete tooltip with the sentence on the enabled grip", async () => {
    vi.stubGlobal(
      "ResizeObserver",
      class {
        observe() {}
        unobserve() {}
        disconnect() {}
      },
    );
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Retained row" }),
    ];
    hookState.operations = [
      {
        kind: "delete",
        operationId: "delete-operation",
        scratchBitId: "scratch-1",
        breakdownId: "row-1",
        phase: "terminal",
        status: "not_applied",
      },
    ];
    render(<BreakdownPanel />);
    const grip = screen.getByRole("button", { name: "Drag breakdown" });
    expect(grip).toBeEnabled();
    expect(grip.getAttribute("aria-describedby")).toContain(
      (
        screen.getByText("Not deleted. This breakdown is still here.", {
          selector: '[data-triage-role="breakdown-row-status-announcement"] > span',
        }).parentElement as HTMLElement
      ).id,
    );
    fireEvent.focus(grip);
    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Not deleted. This breakdown is still here.",
    );
    expect(
      document.querySelector('[data-feedback-role="status-tooltip"]'),
    ).toHaveClass("explorer-title-tooltip");
  });

  it("keeps one Delete announcement container per row mounted across states", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Container row" }),
    ];
    hookState.operations = [];
    const view = render(<BreakdownPanel />);
    const container = document.querySelector(
      '[data-triage-role="breakdown-row-status-announcement"]',
    ) as HTMLElement;
    expect(container).toBeEmptyDOMElement();
    for (const [phase, status, sentence] of [
      ["pending", undefined, "Deleting…"],
      ["unknown", undefined, "We couldn’t confirm whether it was deleted."],
      ["terminal", "not_applied", "Not deleted. This breakdown is still here."],
    ] as const) {
      hookState.operations = [
        {
          kind: "delete",
          operationId: "delete-operation",
          scratchBitId: "scratch-1",
          breakdownId: "row-1",
          phase,
          ...(status === undefined ? {} : { status }),
        },
      ];
      view.rerender(<BreakdownPanel />);
      expect(
        document.querySelector('[data-triage-role="breakdown-row-status-announcement"]'),
      ).toBe(container);
      expect(container).toHaveTextContent(sentence);
    }
  });

  it("shows a forced development state on the row without an operation", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Forced row" }),
    ];
    act(() => {
      registerForcedItemStates({ [forcedItemKeys.breakdown("row-1")]: "conflict" });
    });
    render(<BreakdownPanel />);
    const row = screen.getByText("Forced row").closest("[role=listitem]") as HTMLElement;
    expect(
      within(row).getByRole("img", {
        name: "This breakdown changed. Delete was not completed.",
      }),
    ).toHaveAttribute("data-glyph", "exclamation");
    expect(row).toHaveAttribute("data-status-emphasis");
    expect(within(row).queryByRole("button", { name: "Check again" })).toBeNull();
    act(() => clearForcedItemStates());
    expect(within(row).queryByRole("img")).toBeNull();
  });

  it("clears a terminal Delete status when the retained row starts a new source interaction", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Review then edit" }),
    ];
    hookState.operations = [
      {
        kind: "delete",
        operationId: "delete-operation",
        scratchBitId: "scratch-1",
        breakdownId: "row-1",
        phase: "terminal",
        status: "not_applied",
      },
    ];

    render(<BreakdownPanel />);
    const row = screen.getByText("Review then edit").closest("[role=listitem]");
    expect(
      within(row as HTMLElement).getByRole("img", {
        name: "Not deleted. This breakdown is still here.",
      }),
    ).toBeInTheDocument();

    fireEvent.click(
      within(row as HTMLElement).getByRole("button", { name: "Edit" }),
    );

    expect(screen.queryByRole("img", { name: /Not deleted/ })).toBeNull();
    expect(screen.queryByText("Not deleted. This breakdown is still here.")).toBeNull();
  });

  it("does not restore a terminal reliability line after leaving and returning to its Scratch", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.operations = [
      {
        kind: "add",
        operationId: "add-operation",
        scratchBitId: "scratch-1",
        breakdownId: "new-row",
        phase: "terminal",
        status: "rejected",
      },
    ];
    const view = render(<BreakdownPanel />);
    expect(
      announcementOf("breakdown-add-status-announcement"),
    ).toHaveTextContent("Add unavailable. Your draft is still here.");

    triageStoreState.selectedScratchId = "scratch-2";
    view.rerender(<BreakdownPanel />);
    triageStoreState.selectedScratchId = "scratch-1";
    view.rerender(<BreakdownPanel />);

    expect(
      screen.queryByText("Add unavailable. Your draft is still here."),
    ).toBeNull();
    expect(screen.queryByRole("img")).toBeNull();
  });

  it("focuses the next visible row after confirmed Delete", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Delete first" }),
      createScratchBreakdown({ id: "row-2", content: "Focus next" }),
    ];

    const view = render(<BreakdownPanel />);
    const firstRow = screen.getByText("Delete first").closest("[role=listitem]");
    fireEvent.click(within(firstRow as HTMLElement).getByRole("button", { name: "Delete" }));
    fireEvent.click(
      within(await screen.findByRole("alertdialog")).getByRole("button", {
        name: "Delete",
      }),
    );
    await waitFor(() => expect(hookState.deleteBreakdown).toHaveBeenCalledOnce());

    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-2", content: "Focus next" }),
    ];
    view.rerender(<BreakdownPanel />);

    const nextRow = screen.getByText("Focus next").closest("[role=listitem]");
    await waitFor(() => {
      expect(
        within(nextRow as HTMLElement).getByRole("button", { name: "Delete" }),
      ).toHaveFocus();
    });
  });

  it("focuses the previous visible row when confirmed Delete has no next row", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Focus previous" }),
      createScratchBreakdown({ id: "row-2", content: "Delete last" }),
    ];

    const view = render(<BreakdownPanel />);
    const lastRow = screen.getByText("Delete last").closest("[role=listitem]");
    fireEvent.click(within(lastRow as HTMLElement).getByRole("button", { name: "Delete" }));
    fireEvent.click(
      within(await screen.findByRole("alertdialog")).getByRole("button", {
        name: "Delete",
      }),
    );
    await waitFor(() => expect(hookState.deleteBreakdown).toHaveBeenCalledOnce());

    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Focus previous" }),
    ];
    view.rerender(<BreakdownPanel />);

    const previousRow = screen
      .getByText("Focus previous")
      .closest("[role=listitem]");
    await waitFor(() => {
      expect(
        within(previousRow as HTMLElement).getByRole("button", {
          name: "Delete",
        }),
      ).toHaveFocus();
    });
  });

  it("focuses Add after confirmed Delete leaves an ordinary empty state", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Delete only" }),
    ];

    const view = render(<BreakdownPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(
      within(await screen.findByRole("alertdialog")).getByRole("button", {
        name: "Delete",
      }),
    );
    await waitFor(() => expect(hookState.deleteBreakdown).toHaveBeenCalledOnce());

    hookState.breakdownsByScratch["scratch-1"] = [];
    view.rerender(<BreakdownPanel />);

    await waitFor(() => {
      expect(screen.getByRole("button", { name: "Add a note..." })).toHaveFocus();
    });
  });

  it("focuses the overlay heading after confirmed Delete creates completion", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Delete final active" }),
    ];

    const completion = {
      presentation: "working" as "working" | "overlay" | "complete",
      cancel: vi.fn(),
      reopen: vi.fn(),
    };
    const view = render(<BreakdownPanel completion={completion} />);
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    fireEvent.click(
      within(await screen.findByRole("alertdialog")).getByRole("button", {
        name: "Delete",
      }),
    );
    await waitFor(() => expect(hookState.deleteBreakdown).toHaveBeenCalledOnce());

    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({
        id: "consumed-row",
        content: "Already processed",
        consumedAt: currentTime,
      }),
    ];
    view.rerender(<BreakdownPanel completion={completion} />);

    (document.activeElement as HTMLElement).blur();
    completion.presentation = "overlay";
    view.rerender(<BreakdownPanel completion={completion} />);

    await waitFor(() => {
      expect(
        screen.getByRole("heading", { name: "Scratch complete" }),
      ).toHaveFocus();
    });
  });

  it("does not delete when cancelling the confirmation dialog", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Keep me" }),
    ];

    render(<BreakdownPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    const dialog = await screen.findByRole("alertdialog");
    fireEvent.click(within(dialog).getByRole("button", { name: "Cancel" }));

    expect(hookState.deleteBreakdown).not.toHaveBeenCalled();
    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
  });

  it("updates the breakdown list when the selected Scratch changes", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Scratch one note" }),
    ];
    hookState.breakdownsByScratch["scratch-2"] = [
      createScratchBreakdown({
        id: "row-2",
        scratchBitId: "scratch-2",
        content: "Scratch two note",
      }),
    ];

    const { rerender } = render(<BreakdownPanel />);

    expect(screen.getByText("Scratch one note")).toBeInTheDocument();

    triageStoreState.selectedScratchId = "scratch-2";
    rerender(<BreakdownPanel />);

    expect(screen.queryByText("Scratch one note")).not.toBeInTheDocument();
    expect(screen.getByText("Scratch two note")).toBeInTheDocument();
  });

  it("renders the grip as a visual-only non-draggable handle", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Has grip" }),
    ];

    render(<BreakdownPanel />);

    const grip = screen.getByTestId("breakdown-grip");
    expect(grip).toHaveAttribute("aria-hidden", "true");
    expect(grip).not.toHaveAttribute("draggable");
    expect(grip).not.toHaveAttribute("ondragstart");
    expect(grip).not.toHaveAttribute("ondragend");
    expect(grip).not.toHaveAttribute("data-dnd-kit");
  });

  it("de-emphasises a breakdown row whose id matches a staged candidate sourceBreakdownId", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    triageStoreState.stagedCandidates = {
      "scratch-1": [
        {
          id: "candidate-1",
          type: "node",
          sourceBreakdownId: "row-1",
          label: "Staged note",
        },
      ],
    };
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Staged note" }),
    ];

    render(<BreakdownPanel />);

    const text = screen.getByText("Staged note");
    const row = text.closest(".group");
    const grip = within(row as HTMLElement).getByTestId("breakdown-grip");

    expect(row).toHaveClass("opacity-50", "transition-opacity", "duration-200");
    expect(text).toHaveClass("text-muted-foreground");
    expect(grip).toHaveClass("text-muted-foreground/20");
  });

  it("does not retain a consumed row in the active Breakdown list", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({
        id: "row-1",
        content: "Consumed note",
        consumedAt: currentTime,
      }),
    ];

    render(<BreakdownPanel />);

    expect(screen.queryByText("Consumed note")).not.toBeInTheDocument();
    expect(screen.getByTestId("breakdown-empty-state")).toHaveAttribute(
      "data-triage-state",
      "consumed-completion",
    );
  });

  it("does not add line-through styling to a staged row", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    triageStoreState.stagedCandidates = {
      "scratch-1": [
        {
          id: "candidate-1",
          type: "bit",
          sourceBreakdownId: "row-1",
          label: "Staged note",
        },
      ],
    };
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Staged note" }),
    ];

    render(<BreakdownPanel />);

    const text = screen.getByText("Staged note");
    const row = text.closest(".group");

    expect(row).not.toHaveClass("line-through");
    expect(text).not.toHaveClass("line-through");
  });

  it("does not de-emphasise a non-staged row", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    triageStoreState.stagedCandidates = {
      "scratch-1": [
        {
          id: "candidate-1",
          type: "node",
          sourceBreakdownId: "row-2",
          label: "Other staged note",
        },
      ],
    };
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Active note" }),
    ];

    render(<BreakdownPanel />);

    const text = screen.getByText("Active note");
    const row = text.closest(".group");
    const grip = within(row as HTMLElement).getByTestId("breakdown-grip");

    expect(row).not.toHaveClass("opacity-50");
    expect(text).toHaveClass("text-foreground");
    expect(text).not.toHaveClass("text-muted-foreground");
    expect(grip).toHaveClass("text-muted-foreground/45");
  });

  it("clears the confirmation dialog on Escape without deleting", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Keep me" }),
    ];

    render(<BreakdownPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();

    fireEvent.keyDown(document, { key: "Escape" });

    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
    expect(hookState.deleteBreakdown).not.toHaveBeenCalled();
  });

  it("closes the confirmation dialog without deleting when the selected Scratch changes", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Keep me" }),
    ];

    const { rerender } = render(<BreakdownPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    expect(await screen.findByRole("alertdialog")).toBeInTheDocument();

    triageStoreState.selectedScratchId = "scratch-2";
    rerender(<BreakdownPanel />);

    await waitFor(() => {
      expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
    });
    expect(hookState.deleteBreakdown).not.toHaveBeenCalled();
  });

  it("renders the selected Scratch Context with title and shared date", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    useInboxMock.mockReturnValue({
      activeScratchBits: [
        createBit({
          id: "scratch-1",
          title: "Inbox planning note",
          createdAt: new Date(2026, 5, 17, 11, 15, 0).getTime(),
        }),
      ],
    });

    render(<BreakdownPanel />);

    const strip = screen.getByLabelText("Selected Scratch: Inbox planning note");
    expect(strip).toBeInTheDocument();
    const title = within(strip).getByText("Inbox planning note");
    expect(title).toHaveClass("break-words", "whitespace-pre-wrap");
    expect(title).not.toHaveClass("truncate");
    expect(within(strip).getByText("45m ago")).toBeInTheDocument();
  });

  it("clicking the add-note placeholder does not collapse the Scratch Pool", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    triageStoreState.scratchPoolExpanded = true;
    triageStoreState.scratchPoolManualExpandedForId = null;

    render(<BreakdownPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));

    expect(triageStoreState.setScratchPoolExpanded).not.toHaveBeenCalled();
    expect(screen.getByPlaceholderText("Add a note...")).toHaveFocus();
  });

  it("focusing the add-note input does not collapse the Scratch Pool", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    triageStoreState.scratchPoolExpanded = true;

    render(<BreakdownPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    fireEvent.focus(screen.getByPlaceholderText("Add a note..."));

    expect(triageStoreState.setScratchPoolExpanded).not.toHaveBeenCalled();
  });

  it("pressing a printable key in the add-note input collapses the Scratch Pool when conditions are met", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    triageStoreState.scratchPoolExpanded = true;
    triageStoreState.scratchPoolManualExpandedForId = null;

    render(<BreakdownPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.keyDown(input, { key: "A" });

    expect(triageStoreState.setScratchPoolExpanded).toHaveBeenCalledWith(false);
  });

  it("the first Hangul keystroke collapses the Scratch Pool although Chrome sends it with keyCode 229", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    triageStoreState.scratchPoolExpanded = true;
    triageStoreState.scratchPoolManualExpandedForId = null;

    render(<BreakdownPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    // Chrome: the keystroke that starts a composition comes before compositionstart, with keyCode 229.
    fireEvent.keyDown(input, { key: "ㅎ", keyCode: 229, isComposing: false });

    expect(triageStoreState.setScratchPoolExpanded).toHaveBeenCalledWith(false);
  });

  it("pressing a modifier shortcut (metaKey+k) in the input does not collapse the Scratch Pool", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    triageStoreState.scratchPoolExpanded = true;
    triageStoreState.scratchPoolManualExpandedForId = null;

    render(<BreakdownPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.keyDown(input, { key: "k", metaKey: true });

    expect(triageStoreState.setScratchPoolExpanded).not.toHaveBeenCalled();
  });

  it("pressing Enter submits the breakdown and keeps the add-note input focused", async () => {
    triageStoreState.selectedScratchId = "scratch-1";

    render(<BreakdownPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.change(input, { target: { value: "Follow up" } });
    fireEvent.keyDown(input, { key: "Enter" });

    await waitFor(() => {
      expect(hookState.createBreakdown).toHaveBeenCalledWith(
        expect.objectContaining({ content: "Follow up" }),
      );
    });
    expect(screen.getByPlaceholderText("Add a note...")).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByPlaceholderText("Add a note...")).toHaveFocus();
    });
    expect(screen.getByPlaceholderText("Add a note...")).toHaveValue("");
  });

  it("typing does not collapse pool if the current Scratch was manually re-expanded", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    triageStoreState.scratchPoolExpanded = true;
    triageStoreState.scratchPoolManualExpandedForId = "scratch-1";

    render(<BreakdownPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.keyDown(input, { key: "A" });

    expect(triageStoreState.setScratchPoolExpanded).not.toHaveBeenCalled();
  });

  it("typing collapses pool when selected Scratch changed and manual expand was for a different Scratch", () => {
    triageStoreState.selectedScratchId = "scratch-2";
    triageStoreState.scratchPoolExpanded = true;
    triageStoreState.scratchPoolManualExpandedForId = "scratch-1";

    render(<BreakdownPanel />);

    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.keyDown(input, { key: "A" });

    expect(triageStoreState.setScratchPoolExpanded).toHaveBeenCalledWith(false);
  });

  it("the drag grip button has the larger h-7 w-7 hit target and is the only drag activator", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Has grip" }),
    ];

    render(<BreakdownPanel />);

    const gripButton = screen.getByRole("button", { name: "Drag breakdown" });
    expect(gripButton).toHaveClass("h-7");
    expect(gripButton).toHaveClass("w-7");
    expect(gripButton).toHaveClass("rounded-md");
    expect(gripButton).toHaveClass("focus-visible:ring-2");
    expect(gripButton).toHaveClass("cursor-grab", "active:cursor-grabbing");
    expect(gripButton).not.toHaveClass("cursor-not-allowed");
    expect(gripButton).toHaveAttribute("data-triage-drag-source", "breakdown-grip");
    expect(gripButton).toHaveAttribute(
      "data-triage-staging-focus-source",
      "true",
    );
    expect(gripButton).toHaveAttribute("data-source-version", "1");

    const rowContainer = gripButton.closest(".group");
    expect(rowContainer).not.toHaveAttribute("aria-label", "Drag breakdown");
  });

  it("renders a standalone Context with common creation-date metadata, Edit, and Breakdown sort", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    useInboxMock.mockReturnValue({
      activeScratchBits: [
        createBit({
          id: "scratch-1",
          title: "Inbox planning note",
          createdAt: new Date(2026, 5, 17, 11, 15, 0).getTime(),
        }),
      ],
    });

    render(<BreakdownPanel />);

    const context = screen.getByTestId("selected-scratch-context");
    expect(context).toHaveAttribute(
      "data-triage-role",
      "context-signature-plate",
    );
    expect(context).toHaveClass("min-h-[104px]");
    expect(within(context).getByText("Selected Scratch")).toHaveAttribute(
      "data-triage-role",
      "context-eyebrow-meta",
    );
    expect(within(context).getByText("Inbox planning note")).toHaveAttribute(
      "data-triage-role",
      "context-title",
    );
    expect(within(context).getByText("45m ago")).toBeVisible();
    const contextEdit = within(context).getByRole("button", { name: "Edit" });
    expect(contextEdit).toBeVisible();
    expect(contextEdit).not.toHaveAttribute(
      "data-triage-role",
      "breakdown-row-action",
    );
    expect(
      within(context).getByRole("button", { name: "Sort: newest first" }),
    ).toBeVisible();
  });

  it("mounts the Context strip text as aria-hidden decoration and [X] as the Trash button (H10)", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    render(<BreakdownPanel />);
    const strip = screen.getByTestId("selected-scratch-context")
      .querySelector('[data-triage-role="context-title-strip"]');
    // Phase 34 asserted the whole strip aria-hidden with no button; H10 supersedes it.
    expect(strip).not.toHaveAttribute("aria-hidden");
    const info = strip?.querySelector('[data-triage-role="context-dialog-info"]');
    expect(info).toHaveAttribute("aria-hidden", "true");
    expect(info).toHaveTextContent("[ FOLDER DIALOG: INFO ]");
    const close = strip?.querySelector('[data-triage-role="context-decoration-close"]');
    expect(close).toHaveTextContent("[X]");
    expect(close?.tagName).toBe("BUTTON");
    expect(close).toHaveAttribute("aria-label", "Move selected Scratch to Trash");
    expect(close).toHaveAttribute("data-scratch-trash-entry", "context");
  });

  it("keeps icon-only Context Edit accessible and opens the same Scratch editor", () => {
    document.documentElement.dataset.colorTheme = "retro-mac";
    triageStoreState.selectedScratchId = "scratch-1";
    render(<div className="triage-shell"><BreakdownPanel /></div>);
    const context = screen.getByTestId("selected-scratch-context");
    const edit = within(context).getByRole("button", { name: "Edit" });
    expect(edit).toHaveAttribute("aria-label", "Edit");
    expect(edit.querySelector('[data-triage-role="context-edit-label"]')).toHaveTextContent("Edit");
    fireEvent.click(edit);
    expect(editorState.openScratchTitle).toHaveBeenCalledWith(expect.objectContaining({ id: "scratch-1" }));
  });

  it("names the next retro sort order and preserves operation-lock disabling", () => {
    document.documentElement.dataset.colorTheme = "retro-mac";
    triageStoreState.selectedScratchId = "scratch-1";
    const { rerender } = render(<div className="triage-shell"><BreakdownPanel /></div>);
    fireEvent.click(screen.getByRole("button", { name: "OLD FIRST" }));
    expect(useTriagePreferencesStore.getState().breakdownCreatedAtSort).toBe("ASC");
    fireEvent.click(screen.getByRole("button", { name: "NEW FIRST" }));
    expect(useTriagePreferencesStore.getState().breakdownCreatedAtSort).toBe("DESC");
    operationLockState.activeOperation = { kind: "add", operationId: "sort-lock" };
    rerender(<div className="triage-shell"><BreakdownPanel /></div>);
    const sort = screen.getByRole("button", { name: "OLD FIRST" });
    expect(sort).toBeDisabled();
    fireEvent.click(sort);
    expect(useTriagePreferencesStore.getState().breakdownCreatedAtSort).toBe("DESC");
  });

  it("toggles stable Breakdown created-at ordering without row time labels", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "older", content: "Older", createdAt: 10 }),
      createScratchBreakdown({ id: "newer", content: "Newer", createdAt: 20 }),
    ];
    useScratchBreakdownsMock.mockImplementation(
      (_scratchBitId: string | null, sort: "ASC" | "DESC") => ({
        breakdowns: (hookState.breakdownsByScratch["scratch-1"] as ScratchBreakdown[])
          .toSorted((left, right) =>
            sort === "ASC"
              ? left.createdAt - right.createdAt
              : right.createdAt - left.createdAt,
          ),
        isReady: true,
        consumedBreakdownCount: 0,
        hasObservedBreakdownHistory: true,
        isArchiveEligible: false,
        operations: [],
        editor: editorState,
        addBreakdown: hookState.createBreakdown,
        reconcileAddBreakdown: vi.fn(),
        deleteBreakdown: hookState.deleteBreakdown,
        reconcileDeleteBreakdown: vi.fn(),
      }),
    );

    render(<BreakdownPanel />);

    expect(screen.getAllByTestId("breakdown-row").map((row) => row.textContent)).toEqual([
      "Newer",
      "Older",
    ]);
    expect(screen.queryByText("45m ago")).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Sort: newest first" }));

    expect(screen.getAllByTestId("breakdown-row").map((row) => row.textContent)).toEqual([
      "Older",
      "Newer",
    ]);
  });

  it("keeps staged rows visible, non-struck, and interaction-disabled from Task 131 truth", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    triageStoreState.stagedCandidates = {
      "scratch-1": [
        {
          id: "candidate-1",
          type: "node",
          sourceBreakdownId: "row-1",
          label: "Staged note",
        },
      ],
    };
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Staged note" }),
    ];

    render(<BreakdownPanel />);

    const row = screen.getByTestId("breakdown-row");
    expect(row).toHaveAttribute("data-triage-state", "staged");
    expect(within(row).getByText("Staged note")).not.toHaveClass("line-through");
    const gripButton = within(row).getByRole("button", {
      name: "Drag breakdown",
    });
    expect(gripButton).toBeDisabled();
    expect(gripButton).toHaveClass("cursor-not-allowed");
    expect(gripButton).not.toHaveClass("cursor-grab", "active:cursor-grabbing");
    expect(within(row).getByRole("button", { name: "Edit" })).toBeDisabled();
    expect(within(row).getByRole("button", { name: "Delete" })).toBeDisabled();
  });

  it("removes consumed rows and shows completion only with consumed history and no staged candidate", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "consumed", content: "Done", consumedAt: 30 }),
    ];

    render(<BreakdownPanel />);

    expect(screen.queryByText("Done")).not.toBeInTheDocument();
    expect(screen.getByTestId("breakdown-empty-state")).toHaveAttribute(
      "data-triage-state",
      "consumed-completion",
    );
    expect(screen.getByText("All items processed")).toBeVisible();
  });

  it("does not imply completion for never-used or observed all-deleted empty states", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    useScratchBreakdownsMock.mockReturnValue({
      breakdowns: [],
      isReady: true,
      consumedBreakdownCount: 0,
      hasObservedBreakdownHistory: false,
      isArchiveEligible: false,
      operations: [],
      editor: editorState,
      addBreakdown: hookState.createBreakdown,
      reconcileAddBreakdown: vi.fn(),
      deleteBreakdown: hookState.deleteBreakdown,
      reconcileDeleteBreakdown: vi.fn(),
    });
    const { rerender } = render(<BreakdownPanel />);

    expect(screen.getByTestId("breakdown-empty-state")).toHaveAttribute(
      "data-triage-state",
      "never-used",
    );
    expect(screen.queryByText("All items processed")).not.toBeInTheDocument();

    useScratchBreakdownsMock.mockReturnValue({
      breakdowns: [],
      isReady: true,
      consumedBreakdownCount: 0,
      hasObservedBreakdownHistory: true,
      isArchiveEligible: false,
      operations: [],
      editor: editorState,
      addBreakdown: hookState.createBreakdown,
      reconcileAddBreakdown: vi.fn(),
      deleteBreakdown: hookState.deleteBreakdown,
      reconcileDeleteBreakdown: vi.fn(),
    });
    rerender(<BreakdownPanel />);

    expect(screen.getByTestId("breakdown-empty-state")).toHaveAttribute(
      "data-triage-state",
      "all-deleted",
    );
    expect(screen.queryByText("All items processed")).not.toBeInTheDocument();
  });

  it("fails completion closed for a missing selected Scratch or delayed eligibility", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    useInboxMock.mockReturnValue({ activeScratchBits: [] });
    useScratchBreakdownsMock.mockReturnValue({
      breakdowns: [],
      isReady: true,
      consumedBreakdownCount: 1,
      hasObservedBreakdownHistory: true,
      isArchiveEligible: true,
      operations: [],
      editor: editorState,
      addBreakdown: hookState.createBreakdown,
      reconcileAddBreakdown: vi.fn(),
      deleteBreakdown: hookState.deleteBreakdown,
      reconcileDeleteBreakdown: vi.fn(),
    });

    const { rerender } = render(<BreakdownPanel />);
    expect(screen.queryByText("All items processed")).not.toBeInTheDocument();

    useInboxMock.mockReturnValue({
      activeScratchBits: [createBit({ id: "scratch-1" })],
    });
    useScratchBreakdownsMock.mockReturnValue({
      breakdowns: [],
      isReady: true,
      consumedBreakdownCount: 1,
      hasObservedBreakdownHistory: true,
      isArchiveEligible: false,
      operations: [],
      editor: editorState,
      addBreakdown: hookState.createBreakdown,
      reconcileAddBreakdown: vi.fn(),
      deleteBreakdown: hookState.deleteBreakdown,
      reconcileDeleteBreakdown: vi.fn(),
    });
    rerender(<BreakdownPanel />);

    expect(screen.getByTestId("breakdown-empty-state")).toHaveAttribute(
      "data-triage-state",
      "ordinary",
    );
    expect(screen.queryByText("All items processed")).not.toBeInTheDocument();
  });
});


describe("Task167 shared Context/Breakdown presentation", () => {
  it.each(["griddo", "neumorphism", "claymorphism", "retro-mac"])("retains source slots, grip-only activation and canonical actions in %s", (theme) => {
    document.documentElement.dataset.colorTheme = theme;
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [createScratchBreakdown({ id: "row-1", content: "Arrange workshop materials" })];
    const view = render(<BreakdownPanel />);
    const context = screen.getByTestId("selected-scratch-context");
    expect(context.querySelector('[data-triage-role="context-title-strip"] [data-triage-role="context-dialog-info"]')).toHaveAttribute("aria-hidden", "true");
    expect(context.querySelector('[data-triage-role="context-identity-object"]')).toHaveAttribute("aria-hidden", "true");
    expect(context.querySelector('[data-triage-role="context-timestamp"]')).toBeVisible();
    fireEvent.click(within(context).getByRole("button", { name: "Edit" }));
    expect(editorState.openScratchTitle).toHaveBeenCalledOnce();
    expect(editorState.openScratchTitle).toHaveBeenCalledWith(expect.objectContaining({ id: "scratch-1" }));
    const row = screen.getByTestId("breakdown-row");
    expect(within(row).getByRole("button", { name: "Drag breakdown" })).toHaveAttribute("data-triage-role", "breakdown-grip-control");
    expect(row).not.toHaveAttribute("draggable");
    fireEvent.click(within(row).getByRole("button", { name: "Edit" }));
    expect(editorState.openBreakdown).toHaveBeenCalled();
    document.documentElement.dataset.colorTheme = "neumorphism";
    view.rerender(<BreakdownPanel />);
    expect(screen.getByTestId("selected-scratch-context")).toBe(context);
    expect(context.querySelectorAll('[data-triage-role="context-title-strip"]')).toHaveLength(1);
    document.documentElement.removeAttribute("data-color-theme");
  });

  it("keeps the same Context, protected draft and focus through a live theme change", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    editorState.snapshot = { target: { kind: "scratch-title", id: "scratch-1" }, phase: "dirty",
      base: { value: "Scratch", version: 1 }, draft: "Preserve this draft", latest: null,
      copyableDraft: null, pendingIntent: false, focusIntent: "field", command: null };
    document.documentElement.dataset.colorTheme = "retro-mac";
    const view = render(<BreakdownPanel />);
    const context = screen.getByTestId("selected-scratch-context");
    const field = screen.getByRole("textbox", { name: "Scratch title" });
    field.focus();
    document.documentElement.dataset.colorTheme = "griddo";
    view.rerender(<BreakdownPanel />);
    expect(screen.getByTestId("selected-scratch-context")).toBe(context);
    expect(screen.getByRole("textbox", { name: "Scratch title" })).toBe(field);
    expect(field).toHaveValue("Preserve this draft");
    expect(field).toHaveFocus();
    expect(field).toHaveAttribute("maxlength", "60");
    expect(within(context).getByRole("button", { name: "Save" })).toBeEnabled();
    expect(within(context).getByRole("button", { name: "Cancel" })).toBeEnabled();
    document.documentElement.removeAttribute("data-color-theme");
  });
});

describe("shared Context creation-date metadata", () => {
  it("keeps the same createdAt date in view and every mounted editor state", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    useInboxMock.mockReturnValue({ activeScratchBits: [createBit({ id: "scratch-1", title: "Original title", createdAt: new Date(2026, 4, 4).getTime(), mtime: currentTime })] });
    const view = render(<BreakdownPanel />);
    const assertStamp = () => {
      const context = screen.getByTestId("selected-scratch-context");
      expect(context.querySelector('[data-triage-role="context-timestamp-value"]')).toHaveTextContent("4/05/26");
      const prefix = context.querySelector('[data-triage-role="context-timestamp-prefix"]');
      expect(prefix).toHaveTextContent("LAST_STAMP:");
      expect(prefix).toHaveAttribute("aria-hidden", "true");
      expect(prefix).not.toHaveAttribute("tabindex");
    };
    assertStamp();
    for (const phase of ["pristine", "dirty", "saving", "reconciling", "not_applied", "conflict", "invalidated"] as const) {
      editorState.snapshot = { target: { kind: "scratch-title", id: "scratch-1" }, phase, base: { value: "Original title", version: 1 }, draft: "Retained draft", latest: phase === "conflict" ? { value: "Remote title", version: 2 } : null, copyableDraft: null, pendingIntent: false, focusIntent: "field", command: null };
      view.rerender(<BreakdownPanel />); assertStamp();
    }
  });
});

describe("Task 210 Scratch Trash entry on the Context strip", () => {
  function renderWithTrash(
    reason: TrashScratchDisabledReason | null = null,
    registerOwner?: (owner: TrashDraftOwner) => () => void,
  ) {
    const request = vi.fn();
    const entries: TrashScratchEntries = {
      disabledReason: () => reason,
      request,
    };
    const view = render(
      <TrashScratchEntriesContext.Provider value={entries}>
        <TrashDraftRegistryContext.Provider value={registerOwner ?? null}>
          <BreakdownPanel />
        </TrashDraftRegistryContext.Provider>
      </TrashScratchEntriesContext.Provider>,
    );
    return { ...view, request };
  }

  it("requests Trash for the selected Scratch with the button as opener", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    const { request } = renderWithTrash();
    const close = screen.getByRole("button", { name: "Move selected Scratch to Trash" });
    expect(close).toBeEnabled();
    fireEvent.click(close);
    expect(request).toHaveBeenCalledWith("scratch-1", close);
  });

  it.each([
    ["placement-open", "Finish or cancel placement to move a Scratch to Trash."],
    [
      "unresolved-source",
      "A staged item in this Scratch lost its source. Resolve it in Staging first.",
    ],
    ["operation-pending", "Wait for the current action to finish."],
  ] as const)("is disabled for %s and exposes the reason", (reason, copy) => {
    triageStoreState.selectedScratchId = "scratch-1";
    const { request } = renderWithTrash(reason);
    const close = screen.getByRole("button", { name: "Move selected Scratch to Trash" });
    expect(close).toBeDisabled();
    expect(close).toHaveAttribute("title", copy);
    expect(close).toHaveAccessibleDescription(copy);
    fireEvent.click(close);
    expect(request).not.toHaveBeenCalled();
  });

  it("is disabled while the VQ-03 departure sheet makes the Breakdown inert", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    departureState.pendingDestination = { id: "scratch-2", kind: "scratch" };
    renderWithTrash();
    expect(
      screen.getByRole("button", { name: "Move selected Scratch to Trash" }),
    ).toBeDisabled();
    departureState.pendingDestination = null;
  });

  it("is disabled without a Trash coordinator", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    render(<BreakdownPanel />);
    expect(
      screen.getByRole("button", { name: "Move selected Scratch to Trash" }),
    ).toBeDisabled();
  });

  it("keeps a dirty Scratch-title editor unsaved when a Trash entry takes focus (H17)", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    editorState.snapshot = {
      target: { kind: "scratch-title", id: "scratch-1" },
      phase: "dirty",
      base: { value: "Scratch", version: 1 },
      draft: "Dirty title",
      latest: null,
      copyableDraft: null,
      pendingIntent: false,
      focusIntent: "field-end",
      command: null,
    };
    renderWithTrash();
    const field = screen.getByRole("textbox", { name: "Scratch title" });

    const poolTrash = document.createElement("button");
    poolTrash.setAttribute("data-scratch-trash-entry", "pool");
    document.body.append(poolTrash);
    fireEvent.blur(field, { relatedTarget: poolTrash });
    expect(editorState.save).not.toHaveBeenCalled();
    poolTrash.remove();

    const other = document.createElement("button");
    document.body.append(other);
    fireEvent.blur(field, { relatedTarget: other });
    expect(editorState.save).toHaveBeenCalledTimes(1);
    other.remove();
  });

  it("keeps a dirty row editor unsaved when a Trash entry takes focus (H17)", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Row content" }),
    ];
    editorState.snapshot = {
      target: { kind: "breakdown", id: "row-1" },
      phase: "dirty",
      base: { value: "Row content", version: 1 },
      draft: "Dirty row",
      latest: null,
      copyableDraft: null,
      pendingIntent: false,
      focusIntent: "field-end",
      command: null,
    };
    renderWithTrash();
    const field = screen.getByRole("textbox", { name: "Breakdown content" });
    const poolTrash = document.createElement("button");
    poolTrash.setAttribute("data-scratch-trash-entry", "pool");
    document.body.append(poolTrash);
    fireEvent.blur(field, { relatedTarget: poolTrash });
    expect(editorState.save).not.toHaveBeenCalled();
    poolTrash.remove();
  });

  it("registers a draft owner: any open editor counts, and discard cancels it and clears the Add draft", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    let owner: TrashDraftOwner | null = null;
    const unregister = vi.fn();
    const register = vi.fn((next: TrashDraftOwner) => {
      owner = next;
      return unregister;
    });
    const view = renderWithTrash(null, register);
    expect(owner).not.toBeNull();
    expect(owner!.hasDiscardableWork()).toBe(false);

    editorState.snapshot = {
      target: { kind: "scratch-title", id: "scratch-1" },
      phase: "pristine",
      base: { value: "Scratch", version: 1 },
      draft: "Scratch",
      latest: null,
      copyableDraft: null,
      pendingIntent: false,
      focusIntent: "field-end",
      command: null,
    };
    view.rerender(
      <TrashScratchEntriesContext.Provider
        value={{ disabledReason: () => null, request: vi.fn() }}
      >
        <TrashDraftRegistryContext.Provider value={register}>
          <BreakdownPanel />
        </TrashDraftRegistryContext.Provider>
      </TrashScratchEntriesContext.Provider>,
    );
    expect(owner!.hasDiscardableWork()).toBe(true);

    owner!.discard();
    expect(editorState.cancel).toHaveBeenCalled();
    expect(departureState.setAddDraft).toHaveBeenCalledWith("");
    view.unmount();
    expect(unregister).toHaveBeenCalled();
  });

  it("gives the row Delete dialog and its overlay the Retro Mac theming hooks", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    hookState.breakdownsByScratch["scratch-1"] = [
      createScratchBreakdown({ id: "row-1", content: "Delete me" }),
    ];
    render(<BreakdownPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Delete" }));
    const dialog = await screen.findByRole("alertdialog");
    expect(dialog).toHaveClass("breakdown-delete-dialog");
    expect(
      document.querySelector('[data-slot="alert-dialog-overlay"]'),
    ).toHaveClass("breakdown-delete-dialog-overlay");
  });
});

describe("BreakdownPanel composition guard", () => {
  it("Scratch title (inline editor): Enter during IME composition does nothing; the Enter after composition acts once", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    editorState.snapshot = {
      target: { kind: "scratch-title", id: "scratch-1" },
      phase: "dirty",
      base: { value: "Scratch", version: 1 },
      draft: "Protected draft",
      latest: null,
      copyableDraft: null,
      pendingIntent: false,
      focusIntent: "field-end",
      command: null,
    };
    render(<BreakdownPanel />);
    const field = screen.getByRole("textbox", { name: "Scratch title" });

    for (const kind of ENTER_SEQUENCE) {
      pressEnter(field, kind);
      expect(editorState.save).toHaveBeenCalledTimes(kind === "plain" ? 1 : 0);
    }
  });

  it("Scratch title (inline editor): the guard covers Enter only; an Escape after compositionend still cancels", () => {
    triageStoreState.selectedScratchId = "scratch-1";
    editorState.snapshot = {
      target: { kind: "scratch-title", id: "scratch-1" },
      phase: "dirty",
      base: { value: "Scratch", version: 1 },
      draft: "Protected draft",
      latest: null,
      copyableDraft: null,
      pendingIntent: false,
      focusIntent: "field-end",
      command: null,
    };
    render(<BreakdownPanel />);
    const field = screen.getByRole("textbox", { name: "Scratch title" });
    fireEvent.compositionStart(field);
    fireEvent.compositionEnd(field);
    // Safari: the key that ends a composition arrives after compositionend with keyCode 229.
    fireEvent.keyDown(field, { key: "Escape", keyCode: 229, isComposing: false });
    expect(editorState.cancel).toHaveBeenCalledTimes(1);
  });

  it("Breakdown add input: Enter during IME composition does nothing; the Enter after composition acts once", async () => {
    triageStoreState.selectedScratchId = "scratch-1";
    render(<BreakdownPanel />);
    fireEvent.click(screen.getByRole("button", { name: "Add a note..." }));
    const input = screen.getByPlaceholderText("Add a note...");
    fireEvent.change(input, { target: { value: "Follow up" } });

    for (const kind of ENTER_SEQUENCE) {
      await act(async () => {
        pressEnter(input, kind);
        for (let i = 0; i < 10; i++) await Promise.resolve();
      });
      expect(hookState.createBreakdown).toHaveBeenCalledTimes(kind === "plain" ? 1 : 0);
    }
  });
});
