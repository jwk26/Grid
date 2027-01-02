import { comparable } from "@/lib/utils/text-match";
import { aimOf, favoritesOf, placeOf, takesFavorite, withFavorite } from "@/lib/utils/favorites";
import { hasLeftOfMove } from "@/lib/utils/trash-move";
import type { Language } from "@/lib/locale/language";
import {
  addBreakdownCommandSchema,
  archiveScratchCommandSchema,
  changeStagedTypeCommandSchema,
  deleteBreakdownCommandSchema,
  directPlacementCommandSchema,
  directPlacementUndoCommandSchema,
  restoreUndoSchema,
  saveBreakdownCommandSchema,
  saveScratchTitleCommandSchema,
  scratchDoneCommandSchema,
  stageCandidateCommandSchema,
  stagedPlacementCommandSchema,
  stagedPlacementUndoCommandSchema,
  trashScratchCommandSchema,
  unstageCandidateCommandSchema,
} from "@/lib/db/command-schemas";
import type {
  AddBreakdownCommand,
  AddBreakdownResult,
  ArchiveScratchCommand,
  ArchiveScratchResult,
  ChangeStagedTypeCommand,
  ChangeStagedTypeResult,
  DataStore,
  DeleteBreakdownCommand,
  DeleteBreakdownResult,
  DirectPlacementCommand,
  DirectPlacementUndoCommand,
  StagedPlacementUndoCommand,
  LiveObservable,
  PlacementResult,
  PlacementUndoResult,
  RestoreResult,
  RestoreUndo,
  SaveBreakdownCommand,
  SaveBreakdownResult,
  SaveScratchTitleCommand,
  SaveScratchTitleResult,
  ScratchArchiveEligibility,
  ScratchDoneCommand,
  ScratchDoneResult,
  StageCandidateCommand,
  StageCandidateResult,
  TrashScratchCommand,
  TrashScratchResult,
  UnstageCandidateCommand,
  UnstageCandidateResult,
} from "@/lib/db/datastore";
import { changeStagedTypeVerdict } from "@/lib/db/change-staged-type-verdict";
import { scratchDoneVerdict, type ScratchDoneTarget } from "@/lib/db/scratch-done-verdict";
import { placementUndoVerdict } from "@/lib/db/placement-undo-verdict";
import { buildNodeTitlePath, sortChunks, sortGridItems } from "@/lib/db/read-helpers";
import {
  bitCreateToRow,
  bitFromRow,
  bitPatchToRow,
  chunkCreateToRow,
  chunkFromRow,
  chunkPatchToRow,
  nodeCreateToRow,
  nodeFromRow,
  pullToRow,
} from "@/lib/db/row-mapping";
import type {
  AccountView,
  ChangeRow,
  Envelope,
  PendingEffect,
  RefetchResult,
  SendRequest,
  SnapshotStore,
} from "@/lib/db/snapshot-store";
import { isAccountRejectionCode } from "@/lib/db/snapshot-store";
import * as commandCalls from "@/lib/db/supabase-command-calls";
import {
  chunkPlaceByDateSchema,
  chunkPlaceSchema,
  chunkSchema,
  createBitSchema,
  createChunkSchema,
  createNodeSchema,
  favoritePlaceSchema,
  pullInBitSchema,
  pullInNodeSchema,
  updateBitSchema,
  pendingOperationRecoverySchema,
  updateNodeSchema,
  type Bit,
  type Chunk,
  type ChunkPlace,
  type Node,
  type PullInNode,
  type ScratchBreakdown,
  type StagedCandidate,
} from "@/lib/db/schema";
import {
  callById,
  callWrite,
  callCleanupExpiredTrash,
  callCreateBit,
  callCreateChunk,
  callCreateNode,
  callDeleteChunk,
  callEmptyTrash,
  callUndoArchiveNode,
  callUndoRestore,
  callUndoTrashNode,
  callEnsureAccount,
  callReorderChunks,
  callSetFavorite,
  callUpdateBit,
  callUpdateChunk,
  callUpdateNode,
} from "@/lib/db/supabase-calls";
import { getSupabaseClient, type GriddoSupabaseClient } from "@/lib/db/supabase-client";
import {
  DeadlineConflictError,
  WriteOfflineError,
  WriteOutcomeUnknownError,
  WriteRejectedError,
} from "@/lib/db/write-errors";
import { limitItemsOf, markReported, type ReportWriteFailure, type WriteFailure, type WriteFailureKind } from "@/lib/db/write-failure";
import { isDeadlineAfter } from "@/lib/utils/deadline";
import { neighbourByDate, orderAfter } from "@/lib/utils/step-place";

// The DataStore over the account snapshot (SPEC Architecture Decisions 2 and 19). Task 226 is
// the read side: every read is answered in memory over the snapshot view with SCHEMA Key
// Queries semantics. Results come back in primary-key
// `id` order, then sorted where the read sorts. Task 227 Stage 2 adds the ordinary
// writes (one call each, server-confirmed); the Inbox/Triage commands follow in Stage 3.

type ReadKey =
  | "liveRead"
  | "getNode"
  | "getNodes"
  | "getAllActiveNodes"
  | "getBit"
  | "getBits"
  | "getBitsForNode"
  | "getAllActiveBits"
  | "getScratchArchiveEligibility"
  | "getPlacementUndoTruth"
  | "getScratchBreakdowns"
  | "getAllScratchBreakdowns"
  | "getStagedCandidates"
  | "getAllStagedCandidates"
  | "getChunks"
  | "getActiveGridContents"
  | "getCalendarItems"
  | "getTrashedItems"
  | "getArchivedItems"
  | "searchAll"
  | "getGridOccupancy";

type OrdinaryWriteKey =
  | "createNode"
  | "updateNode"
  | "softDeleteNode"
  | "restoreNode"
  | "undoTrashNode"
  | "undoRestore"
  | "undoArchiveNode"
  | "hardDeleteNode"
  | "cleanupExpiredTrash"
  | "emptyTrash"
  | "createBit"
  | "updateBit"
  | "softDeleteBit"
  | "restoreBit"
  | "hardDeleteBit"
  | "archiveNode"
  | "archiveBit"
  | "unarchiveNode"
  | "unarchiveBit"
  | "ensureSystemNodes"
  | "createChunk"
  | "updateChunk"
  | "deleteChunk"
  | "reorderChunks"
  | "setFavorite"
  | "promoteBitToNode";

type CommandWriteKey =
  | "archiveScratch"
  | "classifyArchiveScratchRecovery"
  | "keepScratchDone"
  | "reopenScratch"
  | "trashScratch"
  | "reconcileTrashScratch"
  | "addBreakdown"
  | "reconcileAddBreakdown"
  | "saveScratchTitle"
  | "reconcileSaveScratchTitle"
  | "saveBreakdown"
  | "reconcileSaveBreakdown"
  | "deleteBreakdown"
  | "reconcileDeleteBreakdown"
  | "stageCandidate"
  | "reconcileStageCandidate"
  | "unstageCandidate"
  | "reconcileUnstageCandidate"
  | "changeStagedType"
  | "placeStagedCandidate"
  | "reconcileStagedPlacement"
  | "placeDirectBreakdown"
  | "reconcileDirectPlacement"
  | "undoStagedPlacement"
  | "reconcileStagedPlacementUndo"
  | "undoDirectPlacement"
  | "reconcileDirectPlacementUndo";

type SearchResult = Awaited<ReturnType<DataStore["searchAll"]>>[number];

// A view's maps are replaced, never mutated, so the sorted copy is cached per map reference and
// a new view starts with a fresh sort. Callers must not mutate the returned array.
const sortedById = new WeakMap<ReadonlyMap<string, never>, readonly never[]>();

function byId<T extends { id: string }>(rows: ReadonlyMap<string, T>): T[] {
  const cached = sortedById.get(rows as ReadonlyMap<string, never>);
  if (cached) return cached as unknown as T[];
  const sorted = [...rows.values()].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  sortedById.set(rows as ReadonlyMap<string, never>, sorted as unknown as readonly never[]);
  return sorted;
}

const isActive = (row: { deletedAt: number | null; archivedAt: number | null }) =>
  row.deletedAt === null && row.archivedAt === null;

// The function each ordinary write method calls (SCHEMA §Exposed functions); a test checks that
// the method sends exactly one request to it (`emptyTrash` then reads the account again).
export const WRITE_FUNCTION: Record<OrdinaryWriteKey | CommandWriteKey, string> = {
  createNode: "create_node",
  updateNode: "update_node",
  softDeleteNode: "soft_delete_node",
  restoreNode: "restore_node",
  undoTrashNode: "undo_trash_node",
  undoRestore: "undo_restore",
  undoArchiveNode: "undo_archive_node",
  hardDeleteNode: "hard_delete_node",
  cleanupExpiredTrash: "cleanup_expired_trash",
  emptyTrash: "empty_trash",
  createBit: "create_bit",
  updateBit: "update_bit",
  softDeleteBit: "soft_delete_bit",
  restoreBit: "restore_bit",
  hardDeleteBit: "hard_delete_bit",
  archiveNode: "archive_node",
  archiveBit: "archive_bit",
  unarchiveNode: "unarchive_node",
  unarchiveBit: "unarchive_bit",
  ensureSystemNodes: "ensure_account",
  createChunk: "create_chunk",
  updateChunk: "update_chunk",
  deleteChunk: "delete_chunk",
  reorderChunks: "reorder_chunks",
  setFavorite: "set_favorite",
  promoteBitToNode: "promote_bit_to_node",
  addBreakdown: "add_breakdown",
  reconcileAddBreakdown: "reconcile_add_breakdown",
  saveScratchTitle: "save_scratch_title",
  reconcileSaveScratchTitle: "reconcile_save_scratch_title",
  saveBreakdown: "save_breakdown",
  reconcileSaveBreakdown: "reconcile_save_breakdown",
  deleteBreakdown: "delete_breakdown",
  reconcileDeleteBreakdown: "reconcile_delete_breakdown",
  stageCandidate: "stage_candidate",
  reconcileStageCandidate: "reconcile_stage_candidate",
  unstageCandidate: "unstage_candidate",
  reconcileUnstageCandidate: "reconcile_unstage_candidate",
  changeStagedType: "change_staged_type",
  placeStagedCandidate: "place_staged_candidate",
  reconcileStagedPlacement: "reconcile_place_staged_candidate",
  placeDirectBreakdown: "place_direct_breakdown",
  reconcileDirectPlacement: "reconcile_place_direct_breakdown",
  undoStagedPlacement: "undo_staged_placement",
  reconcileStagedPlacementUndo: "reconcile_undo_staged_placement",
  undoDirectPlacement: "undo_direct_placement",
  reconcileDirectPlacementUndo: "reconcile_undo_direct_placement",
  archiveScratch: "archive_scratch",
  classifyArchiveScratchRecovery: "classify_archive_scratch_recovery",
  keepScratchDone: "keep_scratch_done",
  reopenScratch: "reopen_scratch",
  trashScratch: "trash_scratch",
  reconcileTrashScratch: "reconcile_trash_scratch",
};

// The Change staged type refusals that can follow from rows the client no longer has.
const STATE_DEPENDENT_CHANGE_TYPE_REFUSALS = new Set(["not_found", "invalid_target"]);

// The send chain of the account's Favorites (SCHEMA §Favorites, "What the client sends").
const FAVORITES_KEY = "favorites";

const chunkUpdateSchema = chunkSchema.omit({ id: true, parentId: true }).partial();

export type SupabaseStoreOptions = Readonly<{
  /** Told once about each ordinary write that was shown at once and then rolled back. */
  reportFailure?: ReportWriteFailure;
  /** True while the connection state is offline: ordinary writes are then not sent (F18). */
  isOffline?: () => boolean;
  /** Told once for each write attempt that the offline gate stopped. */
  reportOffline?: (language?: Language) => void;
}>;

export function createSupabaseStore(
  snapshot: SnapshotStore,
  getClient: () => GriddoSupabaseClient = getSupabaseClient,
  storeOptions: SupabaseStoreOptions = {},
): DataStore {
  const view = (): AccountView => snapshot.getState().view;
  const nodes = () => byId(view().nodes);
  const bits = () => byId(view().bits);
  const chunks = () => byId(view().chunks);

  // Emits the first result once the snapshot is loaded, then again each time the view changes.
  // A result that finishes after a newer read started is dropped, so the last read wins.
  const liveRead = <T>(read: (store: DataStore) => Promise<T>): LiveObservable<T> => ({
    subscribe(observer) {
      let closed = false;
      let latest = 0;
      let lastView: AccountView | null = null;
      const run = () => {
        const current = snapshot.getState();
        if (current.status.phase !== "ready" || current.view === lastView) return;
        lastView = current.view;
        const sequence = ++latest;
        read(store).then(
          (value) => {
            if (!closed && sequence === latest) observer.next?.(value);
          },
          (error: unknown) => {
            if (!closed && sequence === latest) observer.error?.(error);
          },
        );
      };
      const unsubscribe = snapshot.subscribe(run);
      run();
      return {
        unsubscribe() {
          closed = true;
          unsubscribe();
        },
      };
    },
  });

  const getNodes = async (parentId: string | null): Promise<Node[]> =>
    sortGridItems(nodes().filter((node) => node.parentId === parentId && isActive(node)));

  const getBits = async (parentId: string): Promise<Bit[]> =>
    sortGridItems(bits().filter((bit) => bit.parentId === parentId && isActive(bit)));

  // The Undo verdict from the snapshot alone (SCHEMA §Undo placement). Sends no request: the
  // reconcile function answers with the rows it read, which would republish the view and ask a
  // live read again.
  const getPlacementUndoTruth = async (
    command: DirectPlacementUndoCommand | StagedPlacementUndoCommand,
  ): Promise<PlacementUndoResult> => {
    const current = view();
    const staged = "candidateSnapshot" in command;
    const resultId = command.resultSnapshot.id;
    const owner = current.bits.get(command.sourceSnapshot.scratchBitId);
    const ownerParent = owner ? current.nodes.get(owner.parentId) : undefined;
    const sourceCandidate = [...current.stagedCandidates.values()].find(
      (item) => item.sourceBreakdownId === command.sourceSnapshot.id,
    );
    return placementUndoVerdict(
      command,
      {
        resultNode: current.nodes.get(resultId),
        resultBit: current.bits.get(resultId),
        source: current.scratchBreakdowns.get(command.sourceSnapshot.id),
        candidate: staged ? current.stagedCandidates.get(command.candidateSnapshot.id) : undefined,
        sourceCandidate,
        nodes: [...current.nodes.values()],
        bits: [...current.bits.values()],
        chunks: [...current.chunks.values()],
        ownerIsActive:
          owner !== undefined &&
          owner.deletedAt === null &&
          owner.archivedAt === null &&
          ownerParent?.systemRole === "inbox" &&
          ownerParent.deletedAt === null &&
          ownerParent.archivedAt === null,
      },
      staged,
    );
  };

  const getScratchArchiveEligibility = async (
    scratchBitId: string,
  ): Promise<ScratchArchiveEligibility> => {
    const current = view();
    const scratch = current.bits.get(scratchBitId);
    const rows = [...current.scratchBreakdowns.values()].filter(
      (row) => row.scratchBitId === scratchBitId,
    );
    const consumedCount = rows.filter((row) => row.consumedAt !== null).length;
    const unconsumedCount = rows.length - consumedCount;
    const stagedCandidateCount = [...current.stagedCandidates.values()].filter(
      (candidate) => candidate.scratchBitId === scratchBitId && candidate.lifecycle === "staged",
    ).length;
    const parent = scratch ? current.nodes.get(scratch.parentId) : undefined;
    const activeInboxOwner =
      parent?.systemRole === "inbox" && parent.deletedAt === null && parent.archivedAt === null;
    const activeInboxScratch =
      scratch !== undefined && scratch.deletedAt === null && scratch.archivedAt === null && activeInboxOwner;
    return {
      eligible:
        activeInboxScratch && consumedCount >= 1 && unconsumedCount === 0 && stagedCandidateCount === 0,
      scratch: scratch ?? null,
      consumedCount,
      unconsumedCount,
      stagedCandidateCount,
    };
  };

  const searchAll = async (query: string): Promise<SearchResult[]> => {
    const sought = comparable(query);
    if (sought === "") return [];
    const matches = ({ title }: { title: string }) => comparable(title).includes(sought);
    const allNodes = nodes();
    const allBits = bits();
    const activeBitIds = new Set(allBits.filter(isActive).map((bit) => bit.id));
    const nodesById = new Map(allNodes.map((node) => [node.id, node]));
    const bitsById = new Map(allBits.map((bit) => [bit.id, bit]));
    const results: SearchResult[] = [];

    for (const node of allNodes) {
      if (isActive(node) && node.systemRole === null && matches(node)) {
        results.push({ type: "node", item: node, mtime: node.mtime, parentPath: buildNodeTitlePath(node.parentId, nodesById) });
      }
    }
    for (const bit of allBits) {
      if (isActive(bit) && matches(bit)) {
        const isScratch = nodesById.get(bit.parentId)?.systemRole === "inbox";
        results.push({
          type: isScratch ? "scratch" : "bit",
          item: bit,
          mtime: bit.mtime,
          parentPath: isScratch ? [] : buildNodeTitlePath(bit.parentId, nodesById),
          parentNodeId: bit.parentId,
        });
      }
    }
    for (const chunk of chunks()) {
      if (!activeBitIds.has(chunk.parentId) || !matches(chunk)) continue;
      const parentBit = bitsById.get(chunk.parentId);
      results.push({
        type: "chunk",
        item: chunk,
        mtime: parentBit?.mtime ?? 0,
        parentPath: parentBit ? [...buildNodeTitlePath(parentBit.parentId, nodesById), parentBit.title] : [],
        parentBitId: chunk.parentId,
        grandparentNodeId: parentBit?.parentId,
      });
    }
    return results;
  };

  const reads: Pick<DataStore, ReadKey> = {
    liveRead,
    getNode: async (id) => view().nodes.get(id),
    getNodes,
    getAllActiveNodes: async () => nodes().filter(isActive),
    getBit: async (id) => view().bits.get(id),
    getBits,
    getBitsForNode: async (nodeId) => bits().filter((bit) => bit.parentId === nodeId && isActive(bit)),
    getAllActiveBits: async () => bits().filter(isActive),
    getScratchArchiveEligibility,
    getPlacementUndoTruth,
    getScratchBreakdowns: async (scratchBitId) =>
      byId(view().scratchBreakdowns)
        .filter((row: ScratchBreakdown) => row.scratchBitId === scratchBitId)
        .sort((left, right) => left.order - right.order),
    getAllScratchBreakdowns: async () => [...byId(view().scratchBreakdowns)],
    // An idea in Trash keeps its candidates (Hook 4), and no screen shows them: none for a page that has it open still.
    getStagedCandidates: async (scratchBitId) =>
      (view().bits.get(scratchBitId)?.deletedAt ?? null) !== null
        ? []
        : byId(view().stagedCandidates).filter(
            (candidate: StagedCandidate) => candidate.scratchBitId === scratchBitId,
          ),
    getAllStagedCandidates: async () => [...byId(view().stagedCandidates)],
    getChunks: async (bitId) => stepsOf(view(), bitId),
    getActiveGridContents: async (parentId) => {
      const [gridNodes, gridBits] = await Promise.all([
        getNodes(parentId),
        parentId === null ? Promise.resolve([]) : getBits(parentId),
      ]);
      return { nodes: parentId === null ? gridNodes.filter((n) => !n.hiddenFromGrid) : gridNodes, bits: gridBits };
    },
    getCalendarItems: async () => {
      const activeBits = bits().filter(isActive);
      const activeBitIds = new Set(activeBits.map((bit) => bit.id));
      return { nodes: nodes().filter(isActive), bits: activeBits, chunks: chunks().filter((chunk) => activeBitIds.has(chunk.parentId)) };
    },
    getTrashedItems: async () => ({
      nodes: nodes().filter((node) => node.deletedAt !== null),
      bits: bits().filter((bit) => bit.deletedAt !== null),
    }),
    getArchivedItems: async () => ({
      nodes: nodes().filter(
        (node) => node.archivedAt !== null && node.deletedAt === null && node.systemRole === null,
      ),
      bits: bits().filter((bit) => bit.archivedAt !== null && bit.deletedAt === null),
    }),
    searchAll,
    getGridOccupancy: async (parentId) => {
      const occupancy = new Set<string>();
      for (const node of nodes()) {
        if (node.parentId === parentId && isActive(node) && !(parentId === null && node.hiddenFromGrid)) {
          occupancy.add(`${node.x},${node.y}`);
        }
      }
      for (const bit of bits()) {
        if (bit.parentId === parentId && isActive(bit)) occupancy.add(`${bit.x},${bit.y}`);
      }
      return occupancy;
    },
  };

  // --- Ordinary writes (Task 227): one action, one call, server-confirmed ---------------------

  const client = () => getClient();

  type Rejected = { label: string; id?: string; chunk?: boolean };

  // A `rejected` envelope becomes the error callers already match: `GRID_FULL` (restore),
  // `DeadlineConflictError` (a Bit or Node past its parent's deadline), `<Label> not found: <id>`.
  // Any other code is a WriteRejectedError carrying it.
  const rejectionError = (envelope: Envelope, about: Rejected): Error => {
    const rejection = envelope.rejection ?? { code: "rejected" };
    switch (rejection.code) {
      case "grid_full":
        return new WriteRejectedError("GRID_FULL", rejection);
      case "not_found":
        return new WriteRejectedError(`${about.label} not found: ${about.id ?? ""}`, rejection);
      case "deadline_exceeds_parent":
        if (about.chunk) {
          return new WriteRejectedError(
            rejection.table === "nodes"
              ? "Chunk time cannot exceed parent node deadline"
              : "Chunk time cannot exceed parent bit deadline",
            rejection,
          );
        }
        return new DeadlineConflictError("child_exceeds_parent", about.id ? [about.id] : []);
      default:
        return new WriteRejectedError(rejection.code, rejection);
    }
  };

  // Whether a write is on the server, judged from the rows after a refetch: `null` when the refetch
  // settled nothing.
  const keptAfterRefetch = async (
    isKept: (rows: AccountView) => boolean,
    refetched: Promise<RefetchResult | "unsettled"> | undefined,
  ): Promise<boolean | null> => {
    if ((await refetched) !== "applied") return null;
    // The base, not the view: the view also carries later writes that are still pending.
    return isKept(snapshot.getBase());
  };

  // Only the item's own row counts. An extended parent (Hook 2) is not among the effects: it is
  // written in the item's transaction, and somebody may have changed it again since.
  const effectsKept = (effects: readonly PendingEffect[]) => (current: AccountView): boolean =>
    effects.every((effect) => {
      const row = current[effect.table].get(effect.kind === "create" ? effect.record.id : effect.id) as
        | Record<string, unknown>
        | undefined;
      switch (effect.kind) {
        case "create":
          return row !== undefined;
        case "remove":
          return row === undefined || row.deletedAt != null || row.archivedAt != null;
        case "rule":
          return effect.isKept(current);
        case "patch":
          return (
            row !== undefined &&
            Object.entries(effect.patch).every(([key, value]) => JSON.stringify(row[key]) === JSON.stringify(value))
          );
      }
    });

  // What a write that pulls shows beside the item, and every record it names: the send chains it
  // takes part in. A named Chunk's Bit is one of them, since a new order of its Chunks goes there.
  const pullEffects = (pull: PullInNode): PendingEffect[] => [
    ...(["nodes", "bits"] as const).flatMap((table) =>
      (pull[table] ?? []).map(({ id, ...patch }): PendingEffect => ({ kind: "patch", table, id, patch })),
    ),
    ...(pull.chunks ?? []).map(({ id, ...patch }): PendingEffect => ({ kind: "patch", table: "chunks", id, patch })),
  ];
  const pullKeys = (pull: PullInNode): string[] => [
    ...(pull.nodes ?? []).map(({ id }) => `nodes:${id}`),
    ...(pull.bits ?? []).map(({ id }) => `bits:${id}`),
    ...(pull.chunks ?? []).flatMap(({ id }) => {
      const bitId = view().chunks.get(id)?.parentId;
      return bitId ? [`chunks:${id}`, `bits:${bitId}`] : [`chunks:${id}`];
    }),
  ];

  // Whether a call that pulled is on the server (SCHEMA Hook 2, "After an unknown outcome"): the
  // item's own row holds what was sent, and nothing that the call named is left that it should have
  // pulled, that is live, unfinished, inside the item and later than its new deadline. The entries
  // are not asked to match, since the server leaves what another tab moved, finished or deleted.
  // Accepted limit (user, 2026-12-26): an entry left because of the record right above it reads as
  // not written.
  const pullKept =
    (table: "nodes" | "bits", id: string, own: readonly PendingEffect[], pull: PullInNode) =>
    (current: AccountView): boolean => {
      const { deadline, deadlineAllDay } = current[table].get(id) ?? { deadline: null, deadlineAllDay: false };
      if (deadline === null || !effectsKept(own)(current)) return false;
      const late = (at: number | null, allDay: boolean) => at !== null && isDeadlineAfter(at, allDay, deadline, deadlineAllDay);
      // Up from a record's parent to the item, over live Nodes only. It stops at a repeat: two moves that
      // are not settled can show two projects each inside the other.
      const insideNode = (parentId: string | null, seen: readonly string[] = []): boolean => {
        if (parentId === null || seen.includes(parentId)) return false;
        if (parentId === id) return true;
        const parent = current.nodes.get(parentId);
        return parent !== undefined && isActive(parent) && insideNode(parent.parentId, [...seen, parentId]);
      };
      const insideBit = (bitId: string): boolean => {
        if (table === "bits") return bitId === id;
        const bit = current.bits.get(bitId);
        return bit !== undefined && isActive(bit) && insideNode(bit.parentId);
      };
      const left =
        (pull.nodes ?? []).some((entry) => {
          const node = current.nodes.get(entry.id);
          return node !== undefined && isActive(node) && late(node.deadline, node.deadlineAllDay) && insideNode(node.parentId);
        }) ||
        (pull.bits ?? []).some((entry) => {
          const bit = current.bits.get(entry.id);
          return bit !== undefined && bit.status !== "complete" && late(bit.deadline, bit.deadlineAllDay) && insideBit(entry.id);
        }) ||
        (pull.chunks ?? []).some((entry) => {
          const chunk = current.chunks.get(entry.id);
          return chunk !== undefined && chunk.status !== "complete" && late(chunk.time, chunk.timeAllDay) && insideBit(chunk.parentId);
        });
      return !left;
    };

  /**
   * A Bit's Chunks as `getChunks()` gives them: by order, equal ones by id. Not by `byId()`, which keeps its list for
   * each Map: a rule is given one that is still being made.
   */
  const stepsOf = (rows: AccountView, bitId: string): Chunk[] =>
    sortChunks([...rows.chunks.values()].filter((chunk) => chunk.parentId === bitId).sort((a, b) => (a.id < b.id ? -1 : 1)));
  /** Right after the named step, or first. One that is gone from the Bit: nothing was to be moved. */
  const isPlaced = (rows: AccountView, id: string, after: string | null): boolean => {
    const bitId = rows.chunks.get(id)?.parentId;
    const steps = bitId === undefined ? [] : stepsOf(rows, bitId);
    const order = orderAfter(steps, id, after);
    return order === null || order.every((stepId, index) => stepId === steps[index].id);
  };

  // A restore came back when its row is no longer in Trash.
  const restored = (table: "nodes" | "bits", id: string) => (current: AccountView): boolean =>
    current[table].get(id)?.deletedAt === null;

  // A restore from the Archive, or the Undo of an archive, is done when the item is neither archived nor in Trash.
  const isLive = (table: "nodes" | "bits", id: string) => (current: AccountView): boolean => {
    const row = current[table].get(id);
    return row !== undefined && isActive(row);
  };
  const isGone = (table: "nodes" | "bits", id: string) => (current: AccountView): boolean => !current[table].has(id);

  // Empty Trash is done when nothing is left of what this tab listed in Trash now, at the press. An item with
  // another time was restored meanwhile and trashed again; one that was not listed is not asked about.
  const trashEmptied = (): ((current: AccountView) => boolean) => {
    const { nodes: listedNodes, bits: listedBits } = view();
    const isLeft = (rows: ReadonlyMap<string, Node | Bit>, listed: ReadonlyMap<string, Node | Bit>) =>
      [...listed.values()].some(({ id, deletedAt }) => deletedAt !== null && rows.get(id)?.deletedAt === deletedAt);
    return (current) => !isLeft(current.nodes, listedNodes) && !isLeft(current.bits, listedBits);
  };

  // An answer that comes after the account was left is told to nobody, in the store or in a caller: no
  // toast names an item of it.
  const accountGuard = () => {
    const account = snapshot.getEpoch();
    return () => {
      if (snapshot.getEpoch() !== account) throw markReported(new Error("The account was left before the answer"));
    };
  };

  // What a restore answered. The answer of a call that wrote nothing has no `undo`.
  const restoreResult = (envelope: Envelope): RestoreResult => {
    const undo = (envelope.result as { undo?: unknown } | null)?.undo;
    if (!restoreUndoSchema.safeParse(undo).success) return { undo: null, wentHome: false };
    const { state, id, nodes: before } = undo as RestoreUndo;
    const now = envelope.changes.nodes?.upserted.find((row) => row.id === id);
    const wentHome =
      state === "archive" && now?.parent_id === null && before.some((entry) => entry.id === id && entry.parent_id !== null);
    return { undo: undo as RestoreUndo, wentHome };
  };

  // Sends one call and returns its envelope when it was applied. A rejection, an error or an
  // unknown outcome throws; an unknown outcome is never resent, the snapshot store refetches
  // (S16). With `effects` the write shows at once through the pending layer (groups 1 and 2 of
  // SPEC §Write feel) and the view returns to the base on a refusal or an error; without them it
  // is a command and the view waits for the answer (group 3). The chain `key` is the same either way.
  // `failure` names what to tell the feedback layer when the shown change is rolled back: once,
  // here, so no caller reports it again; without it (`report: false`) the caller tells everything.
  // `isKept` gives a command with nothing shown its own verdict after an unknown outcome (a restore
  // or a promotion, Phase 60; a step's delete, Phase 68; a permanent delete and Empty Trash, Phase 72);
  // a command without one throws at once.
  const send = async (
    key: string | readonly string[],
    call: (client: GriddoSupabaseClient, below: () => AccountView) => Promise<Envelope> | null,
    about: Rejected,
    effects: readonly PendingEffect[] = [],
    failure: WriteFailure | null = null,
    isKept: ((rows: AccountView) => boolean) | null = effects.length > 0 ? effectsKept(effects) : null,
    offlineLanguage?: Language,
    needsRows = false,
  ): Promise<Envelope> => {
    if (storeOptions.isOffline?.()) {
      storeOptions.reportOffline?.(offlineLanguage);
      throw markReported(new WriteOfflineError());
    }
    const sendRequest: SendRequest = (below) => call(client(), below);
    const holds = key.includes(FAVORITES_KEY) ? FAVORITES_KEY : undefined;
    const dropIfLeft = accountGuard();
    // Tells the feedback layer once and marks the error, so a caller can drop it.
    const report = <E extends Error>(error: E, extra?: Partial<WriteFailure>): E => {
      if (!failure) return error;
      storeOptions.reportFailure?.({ ...failure, ...extra });
      return markReported(error);
    };
    const outcome =
      effects.length > 0
        ? await snapshot.write({ key, effects, send: sendRequest, holds, needsRows })
        : await snapshot.command({ key, send: sendRequest, holds });
    dropIfLeft();
    switch (outcome.outcome) {
      case "applied":
        return outcome.envelope as Envelope;
      case "rejected": {
        const envelope = outcome.envelope as Envelope;
        const error = rejectionError(envelope, about);
        const rejection = envelope.rejection;
        // The account screen replaces the app (SPEC §App-level screens): no failure toast over it.
        if (isAccountRejectionCode(rejection?.code)) throw markReported(error);
        const items = limitItemsOf(rejection?.table);
        throw report(
          error,
          rejection?.code === "account_limit" && rejection.limit !== undefined && items
            ? { accountLimit: { limit: rejection.limit, items } }
            : undefined,
        );
      }
      case "error":
        throw report(outcome.error instanceof Error ? outcome.error : new Error(String(outcome.error)));
      case "unknown": {
        if (isKept === null) throw new WriteOutcomeUnknownError();
        const kept = await keptAfterRefetch(isKept, outcome.refetched);
        dropIfLeft();
        const unknown = new WriteOutcomeUnknownError(kept);
        throw kept === false ? report(unknown) : unknown;
      }
    }
  };

  const upserted = (envelope: Envelope, table: keyof Envelope["changes"], id: string): ChangeRow => {
    const row = envelope.changes[table]?.upserted.find((candidate) => candidate.id === id);
    if (!row) throw new Error(`The ${table} change set has no row ${id}`);
    return row;
  };

  // What the client shows before the answer (the server's row replaces it at the answer). Only the
  // keys the caller gave are patched; `version` and `mtime` come from the answer.
  const definedOnly = (values: object): Record<string, unknown> =>
    Object.fromEntries(Object.entries(values).filter(([, value]) => value !== undefined));
  const levelOfParent = (parentId: string | null): number =>
    parentId === null ? 0 : (view().nodes.get(parentId)?.level ?? 0) + 1;
  const patchEffect = (table: "nodes" | "bits" | "chunks", id: string, values: object): PendingEffect[] => [
    { kind: "patch", table, id, patch: definedOnly(values) },
  ];
  const removeEffect = (table: "nodes" | "bits", id: string): PendingEffect[] => [{ kind: "remove", table, id }];

  // The item's title as the view shows it now, before the write changes it.
  const titleOf = (table: "nodes" | "bits" | "chunks", id: string): string =>
    (view()[table].get(id) as { title?: string } | undefined)?.title ?? "this item";
  const failureOf = (kind: WriteFailureKind, table: "nodes" | "bits" | "chunks", id: string): WriteFailure => ({
    kind,
    title: titleOf(table, id),
  });
  // Which rolled-back sentence an edit gets: a deadline, a position, a completion, else an edit.
  const editKind = (patch: object, extendParent: boolean): WriteFailureKind => {
    const given = new Set(Object.keys(definedOnly(patch)));
    if (extendParent) return "deadline-extension";
    if (given.has("deadline")) return "deadline";
    if (["parentId", "x", "y"].some((field) => given.has(field))) return "move";
    if (given.has("status")) return "completion";
    return "edit";
  };

  // A create made inside a dialog turns the store's report off: the dialog shows its own line.
  const createFailure = (title: string, options?: { report?: boolean }): WriteFailure | null =>
    options?.report === false ? null : { kind: "create", title };

  const nodeAbout = (id: string): Rejected => ({ label: "Node", id });
  const bitAbout = (id: string): Rejected => ({ label: "Bit", id });
  const chunkAbout = (id: string): Rejected => ({ label: "Chunk", id, chunk: true });

  // A save that extends its parent takes part in the parent's chain too, so that it and a pull of that parent
  // reach the server in the order they were made. Of a move, the new parent.
  const extendedKeys = (isExtending: boolean | undefined, parentId: string | null | undefined): string[] =>
    isExtending && parentId ? [`nodes:${parentId}`] : [];

  // An update that may pull: with nothing named it is the item's own write, as before.
  const sendPulling = (
    table: "nodes" | "bits",
    id: string,
    call: (client: GriddoSupabaseClient, pull: ReturnType<typeof pullToRow>) => Promise<Envelope>,
    own: readonly PendingEffect[],
    list: PullInNode | undefined,
    extended: readonly string[],
    failure: WriteFailure | null,
    language: Language | undefined,
  ): Promise<Envelope> => {
    const keys = [`${table}:${id}`, ...extended];
    const about = table === "nodes" ? nodeAbout(id) : bitAbout(id);
    const pull = pullToRow(list);
    if (!list || !pull) return send(keys, (c) => call(c, undefined), about, own, failure, undefined, language);
    const kept = pullKept(table, id, own, list);
    return send([...keys, ...pullKeys(list)], (c) => call(c, pull), about, [...own, ...pullEffects(list)], failure, kept, language);
  };

  const favoriteIds = (rows: AccountView) => favoritesOf(rows.nodes.values()).map(({ id }) => id);
  // The Nodes of the Favorite writes that are not settled: after an unknown outcome neither the view nor
  // the base shows one until the read that follows.
  const openFavorites = new Map<object, string>();
  // A trash, an archive or the Undo of a restore that takes a Favorite along goes in turn with the Favorite
  // writes, since the server counts their places without it from then on. That Undo sends the projects above
  // the item back too, so it names them all.
  const leavingKeys = (id: string, { own = `nodes:${id}`, leaving = [id] } = {}): string[] => {
    const joins = [view(), snapshot.getBase()].some((rows) => leaving.some((one) => takesFavorite(one, rows.nodes, openFavorites.values())));
    return joins ? [own, FAVORITES_KEY] : [own];
  };

  const ordinary: Pick<DataStore, OrdinaryWriteKey> = {
    createNode: async (data, options) => {
      const parsed = createNodeSchema.parse(data);
      const id = options?.id ?? crypto.randomUUID();
      const now = Date.now();
      const record: Node = {
        ...parsed,
        id,
        level: levelOfParent(parsed.parentId),
        mtime: now,
        createdAt: now,
        version: 1,
        deletedAt: null,
        archivedAt: null,
        systemRole: null,
        hiddenFromGrid: false,
        pastDeadlineDismissed: false,
        favoriteOrder: null,
      };
      const envelope = await send(
        [`nodes:${id}`, ...extendedKeys(options?.extendParent, parsed.parentId)],
        (c) => callCreateNode(c, id, nodeCreateToRow(parsed), options?.extendParent),
        nodeAbout(id),
        [{ kind: "create", table: "nodes", record }],
        createFailure(parsed.title, options),
        undefined,
        options?.language,
      );
      return nodeFromRow(upserted(envelope, "nodes", id) as never);
    },
    updateNode: async (id, data, options) => {
      const parsed = updateNodeSchema.parse(data);
      // A moved Node's own level follows its new parent; its descendants' levels come with the answer.
      const shown = parsed.parentId === undefined ? parsed : { ...parsed, level: levelOfParent(parsed.parentId) };
      const extend = options?.parentDeadline === undefined ? undefined : options.parentDeadline === "extend";
      const list = pullInNodeSchema.optional().parse(options?.pull);
      const failure = options?.report === false ? null : failureOf(editKind(parsed, extend === true), "nodes", id);
      const own = patchEffect("nodes", id, shown);
      await sendPulling("nodes", id, (c, pull) => callUpdateNode(c, id, parsed, extend, pull), own, list, extendedKeys(extend, parsed.parentId === undefined ? view().nodes.get(id)?.parentId : parsed.parentId), failure, options?.language);
    },
    softDeleteNode: async (id) => {
      await send(
        leavingKeys(id),
        (c) => callById(c, "soft_delete_node", id),
        nodeAbout(id),
        removeEffect("nodes", id),
        failureOf("trash", "nodes", id),
      );
    },
    restoreNode: async (id) =>
      restoreResult(await send(`nodes:${id}`, (c) => callById(c, "restore_node", id), nodeAbout(id), [], null, restored("nodes", id))),
    undoRestore: async (undo) => {
      restoreUndoSchema.parse(undo);
      const { state, id } = undo;
      const table = undo.nodes.some((entry) => entry.id === id) ? "nodes" : "bits";
      const entry = undo[table].find((one) => one.id === id);
      await send(
        leavingKeys(id, { own: `${table}:${id}`, leaving: undo.nodes.map((node) => node.id) }),
        (c) => callUndoRestore(c, undo),
        table === "nodes" ? nodeAbout(id) : bitAbout(id),
        [],
        null,
        // The item has its former time again. One that was changed since has another: nothing was undone.
        (current) => {
          const row = current[table].get(id);
          return row !== undefined && (state === "trash" ? row.deletedAt === entry?.deleted_at : row.archivedAt === entry?.archived_at);
        },
      );
    },
    undoTrashNode: async (id, deletedAt) => {
      await send(
        `nodes:${id}`,
        (c) => callUndoTrashNode(c, id, deletedAt),
        nodeAbout(id),
        [],
        null,
        // The Node's own row says too little: it can be back while the rest of the move is not.
        (current) => current.nodes.has(id) && !hasLeftOfMove(id, deletedAt, current.nodes.values(), current.bits.values()),
      );
    },
    hardDeleteNode: async (id) => {
      await send(`nodes:${id}`, (c) => callById(c, "hard_delete_node", id), nodeAbout(id), [], null, isGone("nodes", id));
      return { status: "deleted" };
    },
    archiveNode: async (id) => {
      await send(
        leavingKeys(id),
        (c) => callById(c, "archive_node", id),
        nodeAbout(id),
        removeEffect("nodes", id),
        failureOf("archive", "nodes", id),
      );
    },
    unarchiveNode: async (id) =>
      restoreResult(await send(`nodes:${id}`, (c) => callById(c, "unarchive_node", id), nodeAbout(id), [], null, isLive("nodes", id))),
    undoArchiveNode: async (id, archivedAt) => {
      const envelope = await send(
        `nodes:${id}`,
        (c) => callUndoArchiveNode(c, id, archivedAt),
        nodeAbout(id),
        [],
        null,
        isLive("nodes", id),
      );
      return { wentHome: (envelope.result as { went_home?: string | null } | null)?.went_home ?? null };
    },
    cleanupExpiredTrash: async () => {
      // An automatic call: while offline it waits for the next hour, with no toast.
      if (storeOptions.isOffline?.()) return { status: "deleted" };
      await send("account", callCleanupExpiredTrash, { label: "Account" });
      return { status: "deleted" };
    },
    emptyTrash: async () => {
      const dropIfLeft = accountGuard();
      await send("account", callEmptyTrash, { label: "Account" }, [], null, trashEmptied());
      // The answer names only what this call deleted. What another tab had deleted before it is still in the
      // snapshot, so the account is read again; a read that fails changes nothing of the answer.
      await snapshot.refetch();
      dropIfLeft();
      return { status: "deleted" };
    },
    ensureSystemNodes: async () => {
      await send("account", callEnsureAccount, { label: "Account" });
    },
    createBit: async (data, options) => {
      const parsed = createBitSchema.parse(data);
      const id = options?.id ?? crypto.randomUUID();
      const now = Date.now();
      const record: Bit = {
        ...parsed,
        id,
        status: "active",
        mtime: now,
        createdAt: now,
        version: 1,
        deletedAt: null,
        archivedAt: null,
        pastDeadlineDismissed: false,
      };
      const envelope = await send(
        [`bits:${id}`, ...extendedKeys(options?.extendParent, parsed.parentId)],
        (c) => callCreateBit(c, id, bitCreateToRow(parsed), options?.extendParent),
        bitAbout(id),
        [{ kind: "create", table: "bits", record }],
        createFailure(parsed.title, options),
        undefined,
        options?.language,
      );
      return bitFromRow(upserted(envelope, "bits", id) as never);
    },
    updateBit: async (id, data, options) => {
      const parsed = updateBitSchema.parse(data);
      const list = pullInBitSchema.optional().parse(options?.pull);
      await sendPulling(
        "bits",
        id,
        (c, pull) => callUpdateBit(c, id, bitPatchToRow(parsed), options?.extendParent === true, pull),
        patchEffect("bits", id, parsed),
        list,
        extendedKeys(options?.extendParent, parsed.parentId ?? view().bits.get(id)?.parentId),
        options?.report === false
          ? null
          : failureOf(editKind(parsed, options?.extendParent === true), "bits", id),
        options?.language,
      );
    },
    softDeleteBit: async (id) => {
      await send(
        `bits:${id}`,
        (c) => callById(c, "soft_delete_bit", id),
        bitAbout(id),
        removeEffect("bits", id),
        failureOf("trash", "bits", id),
      );
    },
    restoreBit: async (id) =>
      restoreResult(await send(`bits:${id}`, (c) => callById(c, "restore_bit", id), bitAbout(id), [], null, restored("bits", id))),
    hardDeleteBit: async (id) => {
      await send(`bits:${id}`, (c) => callById(c, "hard_delete_bit", id), bitAbout(id), [], null, isGone("bits", id));
      return { status: "deleted" };
    },
    archiveBit: async (id) => {
      await send(
        `bits:${id}`,
        (c) => callById(c, "archive_bit", id),
        bitAbout(id),
        removeEffect("bits", id),
        failureOf("archive", "bits", id),
      );
    },
    unarchiveBit: async (id) => {
      await send(`bits:${id}`, (c) => callById(c, "unarchive_bit", id), bitAbout(id), [], null, isLive("bits", id));
    },
    createChunk: async (data, options) => {
      const parsed = createChunkSchema.parse(data);
      const id = crypto.randomUUID();
      const record: Chunk = { ...parsed, id, status: "incomplete" };
      const envelope = await send(
        `chunks:${id}`,
        (c) => callCreateChunk(c, id, chunkCreateToRow(parsed)),
        chunkAbout(id),
        [{ kind: "create", table: "chunks", record }],
        createFailure(parsed.title, options),
        undefined,
        options?.language,
      );
      return chunkFromRow(upserted(envelope, "chunks", id) as never);
    },
    updateChunk: async (id, data, options) => {
      const parsed = chunkUpdateSchema.parse(data);
      if (parsed.order !== undefined) {
        throw new Error("A Chunk's order changes only through reorderChunks or with the place of its date");
      }
      const place = chunkPlaceSchema.or(chunkPlaceByDateSchema).optional().parse(options?.place);
      if (place && (parsed.time === undefined || parsed.time === null)) throw new Error("A Chunk's place goes only with its date");
      const isByDate = place !== undefined && "by" in place;
      if (place && !isByDate && place.after?.toLowerCase() === id.toLowerCase()) throw new Error("A Chunk cannot stand after itself");
      const bitId = view().chunks.get(id)?.parentId;
      const steps = place && bitId !== undefined ? stepsOf(view(), bitId) : [];
      const own = patchEffect("chunks", id, parsed);
      const waiting = new Set(isByDate ? place.waiting : []);
      const neighbourIn = (rows: AccountView): ChunkPlace | null => {
        if (place === undefined || !isByDate) return place ?? null;
        const list = bitId === undefined ? [] : stepsOf(rows, bitId);
        return neighbourByDate(list.map((step) => (step.id === id ? { ...step, ...definedOnly(parsed) } : step)), id, waiting);
      };
      // What the request named, `null` for no place. From then on it also says what shows and what was saved.
      let sent: ChunkPlace | null | undefined;
      let hadDate = false;
      const order: PendingEffect = {
        kind: "rule",
        table: "chunks",
        id,
        // The order of every step and not only of those that move, so that it shows whole. A named step that is not
        // among them: the date alone shows, and the server decides.
        patches: (below) => {
          const to = sent === undefined ? neighbourIn(below) : sent;
          const ids = to === null || bitId === undefined ? null : orderAfter(stepsOf(below, bitId), id, to.after);
          return (ids ?? []).map((stepId, index) => [stepId, { order: index }] as const);
        },
        // Date and place are one transaction, so the date alone tells, unless the step had it already.
        isKept: (rows) => !sent || !hadDate || isPlaced(rows, id, sent.after),
      };
      await send(
        // In turn with its Bit's other writes: rows of Chunks have no version, so a crossed answer to a new order
        // would put the older time back. The answer to a place brings the other steps' rows too, so it takes its turn
        // with each of them, or the row of a step deleted meanwhile would come back.
        [`chunks:${id}`, ...(bitId === undefined ? [] : [`bits:${bitId}`]), ...steps.map((step) => `chunks:${step.id}`)],
        (c, below) => {
          const now = snapshot.getBase().chunks.get(id);
          hadDate = now !== undefined && now.time === parsed.time && now.timeAllDay === (parsed.timeAllDay ?? now.timeAllDay);
          sent = neighbourIn(below());
          return callUpdateChunk(c, id, chunkPatchToRow(parsed), options?.extendParent === true, sent ?? undefined);
        },
        chunkAbout(id),
        place === undefined ? own : [...own, order],
        options?.report === false ? null : failureOf(editKind(parsed, options?.extendParent === true), "chunks", id),
        undefined,
        options?.language,
        isByDate,
      );
    },
    deleteChunk: async (id) => {
      await send(`chunks:${id}`, (c) => callDeleteChunk(c, id), chunkAbout(id), [], null, (current) => !current.chunks.has(id));
    },
    reorderChunks: async (bitId, chunkIds, options) => {
      // Chunk i of the list takes order i (reorder_chunks), shown together.
      const effects = chunkIds.flatMap((chunkId, order): PendingEffect[] => patchEffect("chunks", chunkId, { order }));
      await send(
        `bits:${bitId}`,
        (c) => callReorderChunks(c, bitId, chunkIds),
        bitAbout(bitId),
        effects,
        options?.report === false ? null : failureOf("edit", "bits", bitId),
        undefined,
        options?.language,
      );
    },
    setFavorite: async (nodeId, place) => {
      const parsed = favoritePlaceSchema.parse(place);
      const now = favoriteIds(view());
      const isMove = parsed !== null && now.includes(nodeId);
      const aim = aimOf(parsed, now.filter((id) => id !== nodeId));
      const placeIn = (order: readonly string[]) => placeOf(aim, order.filter((id) => id !== nodeId));
      // The server would add a Node that is no Favorite: a move whose add failed must not bring it back.
      const isLost = (order: readonly string[]) => isMove && !order.includes(nodeId);
      const effect: PendingEffect = {
        kind: "rule",
        table: "nodes",
        id: nodeId,
        patches: (below) => {
          const order = favoriteIds(below);
          if (isLost(order) || !below.nodes.has(nodeId)) return [];
          const next = withFavorite(order, nodeId, placeIn(order)).map((id, favoriteOrder) => [id, { favoriteOrder }] as const);
          return aim === null ? [...next, [nodeId, { favoriteOrder: null }]] : next;
        },
        // Another tab can have changed the other places: an add or a removal is judged by whether the Node
        // is a Favorite, a move by whether it stands where the same rule puts it.
        isKept: (rows) => {
          const order = favoriteIds(rows);
          if (isMove) return order.includes(nodeId) && order.indexOf(nodeId) === placeIn(order);
          return order.includes(nodeId) === (aim !== null);
        },
      };
      const kind = aim === null ? "favorite-remove" : isMove ? "favorite-move" : "favorite-add";
      const open = {};
      openFavorites.set(open, nodeId);
      try {
        await send(
          [`nodes:${nodeId}`, FAVORITES_KEY],
          (c, below) => {
            const order = favoriteIds(below());
            return isLost(order) ? null : callSetFavorite(c, nodeId, placeIn(order));
          },
          nodeAbout(nodeId),
          [effect],
          failureOf(kind, "nodes", nodeId),
        );
      } finally {
        openFavorites.delete(open);
      }
    },
    promoteBitToNode: async (bitId) => {
      const envelope = await send(
        `bits:${bitId}`,
        (c) => callById(c, "promote_bit_to_node", bitId),
        bitAbout(bitId),
        [],
        null,
        // Promoted, the Bit's row is gone.
        (current) => !current.bits.has(bitId),
      );
      const nodeId = (envelope.result as { id?: string } | null)?.id;
      if (!nodeId) throw new Error("promote_bit_to_node returned no Node id");
      return nodeFromRow(upserted(envelope, "nodes", nodeId) as never);
    },
  };

  // --- Inbox/Triage commands (Task 227): one function, one request; reconciles read only -------
  //
  // A command answers with its result, never a throw, for every status the function returns,
  // `rejected`, `conflict` and `not_applied` included. An API error or an unknown outcome throws:
  // the hooks mark the operation `unknown` and reconcile from a throw, so nothing is resent here.
  // Result rows are the current rows of the snapshot after the envelope's `changes` reached the
  // base. A Delete, Unstage, Trash, placement or Undo that was already applied carries no deleted id
  // (the candidate, the Scratch's rows or the placed result), so those answers refetch first (S32).

  const runCommand = async (key: string, fn: commandCalls.FunctionCall): Promise<Envelope> => {
    const outcome = await snapshot.command({ key, send: () => callWrite(client(), fn.name, fn.args) });
    switch (outcome.outcome) {
      case "applied":
      case "rejected":
        return outcome.envelope as Envelope;
      case "error":
        throw outcome.error instanceof Error ? outcome.error : new Error(String(outcome.error));
      case "unknown":
        throw new WriteOutcomeUnknownError();
    }
  };

  const scratchKey = (scratchBitId: string) => `scratch:${scratchBitId}`;
  const sourceKey = (sourceId: string) => {
    const owner = view().scratchBreakdowns.get(sourceId)?.scratchBitId;
    return owner ? scratchKey(owner) : `source:${sourceId}`;
  };

  const refetchIfAlreadyApplied = async (envelope: Envelope) => {
    if (envelope.status === "already_applied") await snapshot.refetch();
  };

  const candidateOfSource = (sourceId: string): StagedCandidate | null => {
    for (const candidate of view().stagedCandidates.values()) {
      if (candidate.sourceBreakdownId === sourceId) return candidate;
    }
    return null;
  };
  const rejectionOf = (envelope: Envelope) => (envelope.rejection ? { rejection: envelope.rejection } : {});

  const addResult = (operationId: string, command: AddBreakdownCommand, envelope: Envelope): AddBreakdownResult => ({
    operationId,
    status: envelope.status,
    breakdown: view().scratchBreakdowns.get(command.breakdownId) ?? null,
    scratch: view().bits.get(command.scratchBitId) ?? null,
    ...rejectionOf(envelope),
  });
  const titleResult = (command: SaveScratchTitleCommand, envelope: Envelope): SaveScratchTitleResult => ({
    operationId: command.operationId,
    status: envelope.status,
    scratch: view().bits.get(command.scratchBitId) ?? null,
  });
  const saveResult = (command: SaveBreakdownCommand, envelope: Envelope): SaveBreakdownResult => {
    const breakdown = view().scratchBreakdowns.get(command.breakdownId) ?? null;
    return {
      operationId: command.operationId,
      status: envelope.status,
      breakdown,
      candidate: candidateOfSource(command.breakdownId),
      scratch: breakdown ? (view().bits.get(breakdown.scratchBitId) ?? null) : null,
    };
  };
  const deleteResult = (command: DeleteBreakdownCommand, envelope: Envelope): DeleteBreakdownResult => ({
    operationId: command.operationId,
    status: envelope.status,
    breakdown: view().scratchBreakdowns.get(command.breakdownId) ?? null,
    candidate: candidateOfSource(command.breakdownId),
    scratch: view().bits.get(command.scratchBitId) ?? null,
  });
  const stageResult = (command: StageCandidateCommand, envelope: Envelope): StageCandidateResult => ({
    operationId: command.operationId,
    status: envelope.status,
    candidate: view().stagedCandidates.get(command.candidateId) ?? candidateOfSource(command.sourceBreakdownId),
    source: view().scratchBreakdowns.get(command.sourceBreakdownId) ?? null,
    scratch: view().bits.get(command.scratchBitId) ?? null,
  });
  const unstageResult = (command: UnstageCandidateCommand, envelope: Envelope): UnstageCandidateResult => ({
    operationId: command.operationId,
    status: envelope.status,
    candidate: view().stagedCandidates.get(command.candidateId) ?? null,
    source: view().scratchBreakdowns.get(command.sourceBreakdownId) ?? null,
  });
  const changeTypeResult = (command: ChangeStagedTypeCommand, envelope: Envelope): ChangeStagedTypeResult => ({
    operationId: command.operationId,
    status: envelope.status,
    candidate: view().stagedCandidates.get(command.candidateId) ?? null,
    source: view().scratchBreakdowns.get(command.sourceBreakdownId) ?? null,
    ...rejectionOf(envelope),
  });

  // Change staged type (Phase 58) has no reconcile function (SCHEMA atomic command matrix), so an
  // unknown outcome is settled here: the snapshot store's own refetch after the unknown outcome is
  // awaited, and only a read that settles (`applied`; not `unsettled`, `failed`, `rejected`, or
  // none after a reset) is classified by the matrix rule from the base it loaded. Otherwise the
  // answer is `unknown`. No second call and no read of its own on this path (CLAUDE.md Rule 6).
  const changeStagedType = async (command: ChangeStagedTypeCommand): Promise<ChangeStagedTypeResult> => {
    const parsed = changeStagedTypeCommandSchema.parse(command);
    const fn = commandCalls.changeStagedTypeCall(parsed);
    const outcome = await snapshot.command({
      key: sourceKey(parsed.sourceBreakdownId),
      send: () => callWrite(client(), fn.name, fn.args),
    });
    switch (outcome.outcome) {
      case "applied":
        // `already_applied` carries the current candidate and source rows, so no refetch.
        return changeTypeResult(parsed, outcome.envelope as Envelope);
      case "rejected": {
        const envelope = outcome.envelope as Envelope;
        // A conflict's envelope carries no deleted id: when it lacks the candidate or the source
        // (a later Unstage, placement or deletion), the view would keep the gone row, so the
        // answer reads the snapshot once. So does a state-dependent refusal (the Scratch or the
        // source gone): the snapshot store has already started that read, and `refetch()` joins
        // it while it is in flight (after it has landed, one more read starts; the rows are right
        // either way).
        const carries = (table: "staged_candidates" | "scratch_breakdowns", rowId: string) =>
          envelope.changes[table]?.upserted.some((row) => row.id === rowId) ?? false;
        const stale =
          envelope.status === "conflict"
            ? !carries("staged_candidates", parsed.candidateId) || !carries("scratch_breakdowns", parsed.sourceBreakdownId)
            : STATE_DEPENDENT_CHANGE_TYPE_REFUSALS.has(envelope.rejection?.code ?? "");
        if (stale) await snapshot.refetch();
        return changeTypeResult(parsed, envelope);
      }
      case "error":
        throw outcome.error instanceof Error ? outcome.error : new Error(String(outcome.error));
      case "unknown": {
        // A gateway error (408, 502, 503, 504) or a lost connection ends the request at the
        // client while the server transaction may still run: a read before its commit then
        // classifies `not_applied` and the write lands after it. The same command sent again at
        // those versions answers `already_applied`, so nothing is doubled; a caller that offers
        // Retry keeps the operation id (SCHEMA §Repository Operation Contract).
        const settled = outcome.refetched ? await outcome.refetched : "unsettled";
        if (settled !== "applied") return { operationId: parsed.operationId, outcome: "unknown" };
        const base = snapshot.getBase();
        const candidate = base.stagedCandidates.get(parsed.candidateId);
        const source = base.scratchBreakdowns.get(parsed.sourceBreakdownId);
        return {
          operationId: parsed.operationId,
          status: changeStagedTypeVerdict(parsed, { scratch: source && base.bits.get(source.scratchBitId), candidate, source }),
          candidate: candidate ?? null,
          source: source ?? null,
        };
      }
    }
  };

  // Keep as done and Reopen (Phase 77), which differ in the status alone and have no reconcile function either. What
  // refuses one can be rows that another tab placed, deleted or staged, and no refusal names a row that is gone, so
  // every refusal and conflict reads the account again before it answers. After a lost answer the snapshot
  // store's own read is judged, as for Change staged type: no second call, no read of its own. The answer is for
  // the account that asked: once that one was left, nothing is answered.
  const settleScratch = async (to: ScratchDoneTarget, command: ScratchDoneCommand): Promise<ScratchDoneResult> => {
    const parsed = scratchDoneCommandSchema.parse(command);
    const fn = to === "complete" ? commandCalls.keepScratchDoneCall(parsed) : commandCalls.reopenScratchCall(parsed);
    const dropIfLeft = accountGuard();
    const outcome = await snapshot.command({
      key: scratchKey(parsed.scratchBitId),
      send: () => callWrite(client(), fn.name, fn.args),
    });
    dropIfLeft();
    switch (outcome.outcome) {
      case "applied":
      case "rejected": {
        const envelope = outcome.envelope as Envelope;
        // The account screen replaces the app, so there is nothing to read for it.
        if (outcome.outcome === "rejected" && !isAccountRejectionCode(envelope.rejection?.code)) {
          await snapshot.refetch();
          dropIfLeft();
        }
        return {
          operationId: parsed.operationId,
          status: envelope.status,
          // As the server has it: a circle pressed on the idea at this moment is no part of the answer.
          scratch: snapshot.getBase().bits.get(parsed.scratchBitId) ?? null,
          ...rejectionOf(envelope),
        };
      }
      case "error":
        throw outcome.error instanceof Error ? outcome.error : new Error(String(outcome.error));
      case "unknown": {
        // A read before the request's own end can show the old rows while the write still lands after it; the same
        // command sent again by the user then answers `already_applied`, so nothing is doubled.
        const settled = outcome.refetched ? await outcome.refetched : "unsettled";
        dropIfLeft();
        if (settled !== "applied") return { operationId: parsed.operationId, outcome: "unknown" };
        const scratch = snapshot.getBase().bits.get(parsed.scratchBitId);
        return {
          operationId: parsed.operationId,
          status: scratchDoneVerdict(to, parsed, scratch),
          scratch: scratch ?? null,
        };
      }
    }
  };

  const placementResult = (
    command: DirectPlacementCommand & { candidateId?: string },
    envelope: Envelope,
  ): PlacementResult => ({
    operationId: command.operationId,
    status: envelope.status,
    result: view().nodes.get(command.resultId) ?? view().bits.get(command.resultId) ?? null,
    source: view().scratchBreakdowns.get(command.sourceBreakdownId) ?? null,
    candidate: command.candidateId
      ? (view().stagedCandidates.get(command.candidateId) ?? null)
      : candidateOfSource(command.sourceBreakdownId),
    ...rejectionOf(envelope),
  });
  const undoResult = (
    command: DirectPlacementUndoCommand & { candidateSnapshot?: StagedCandidate },
    envelope: Envelope,
  ): PlacementUndoResult => ({
    operationId: command.operationId,
    status: envelope.status,
    result: view().nodes.get(command.resultSnapshot.id) ?? view().bits.get(command.resultSnapshot.id) ?? null,
    source: view().scratchBreakdowns.get(command.sourceSnapshot.id) ?? null,
    candidate: command.candidateSnapshot ? (view().stagedCandidates.get(command.candidateSnapshot.id) ?? null) : null,
  });
  const archiveResult = (command: ArchiveScratchCommand, envelope: Envelope): ArchiveScratchResult => ({
    operationId: command.operationId,
    status: envelope.status,
    scratch: view().bits.get(command.scratchBitId) ?? null,
  });
  const trashResult = (command: TrashScratchCommand, envelope: Envelope): TrashScratchResult => ({
    operationId: command.operationId,
    status: envelope.status,
    scratch: view().bits.get(command.scratchBitId) ?? null,
    candidates: [...view().stagedCandidates.values()]
      .filter((candidate) => candidate.scratchBitId === command.scratchBitId)
      .sort((left, right) => (left.id < right.id ? -1 : left.id > right.id ? 1 : 0)),
  });

  const commands: Pick<DataStore, CommandWriteKey> = {
    addBreakdown: async (command) => {
      const parsed = addBreakdownCommandSchema.parse(command);
      return addResult(parsed.operationId, parsed, await runCommand(scratchKey(parsed.scratchBitId), commandCalls.addBreakdownCall(parsed)));
    },
    reconcileAddBreakdown: async (command) => {
      const parsed = addBreakdownCommandSchema.parse(command);
      return addResult(parsed.operationId, parsed, await runCommand(scratchKey(parsed.scratchBitId), commandCalls.reconcileAddBreakdownCall(parsed)));
    },
    saveScratchTitle: async (command) => {
      const parsed = saveScratchTitleCommandSchema.parse(command);
      return titleResult(parsed, await runCommand(scratchKey(parsed.scratchBitId), commandCalls.saveScratchTitleCall(parsed)));
    },
    reconcileSaveScratchTitle: async (command) => {
      const parsed = saveScratchTitleCommandSchema.parse(command);
      return titleResult(parsed, await runCommand(scratchKey(parsed.scratchBitId), commandCalls.reconcileSaveScratchTitleCall(parsed)));
    },
    saveBreakdown: async (command) => {
      const parsed = saveBreakdownCommandSchema.parse(command);
      return saveResult(parsed, await runCommand(sourceKey(parsed.breakdownId), commandCalls.saveBreakdownCall(parsed)));
    },
    reconcileSaveBreakdown: async (command) => {
      const parsed = saveBreakdownCommandSchema.parse(command);
      return saveResult(parsed, await runCommand(sourceKey(parsed.breakdownId), commandCalls.reconcileSaveBreakdownCall(parsed)));
    },
    deleteBreakdown: async (command) => {
      const parsed = deleteBreakdownCommandSchema.parse(command);
      const envelope = await runCommand(scratchKey(parsed.scratchBitId), commandCalls.deleteBreakdownCall(parsed));
      await refetchIfAlreadyApplied(envelope);
      return deleteResult(parsed, envelope);
    },
    reconcileDeleteBreakdown: async (command) => {
      const parsed = deleteBreakdownCommandSchema.parse(command);
      const envelope = await runCommand(scratchKey(parsed.scratchBitId), commandCalls.reconcileDeleteBreakdownCall(parsed));
      await refetchIfAlreadyApplied(envelope);
      return deleteResult(parsed, envelope);
    },
    stageCandidate: async (command) => {
      const parsed = stageCandidateCommandSchema.parse(command);
      return stageResult(parsed, await runCommand(scratchKey(parsed.scratchBitId), commandCalls.stageCandidateCall(parsed)));
    },
    reconcileStageCandidate: async (command) => {
      const parsed = stageCandidateCommandSchema.parse(command);
      return stageResult(parsed, await runCommand(scratchKey(parsed.scratchBitId), commandCalls.reconcileStageCandidateCall(parsed)));
    },
    unstageCandidate: async (command) => {
      const parsed = unstageCandidateCommandSchema.parse(command);
      const envelope = await runCommand(sourceKey(parsed.sourceBreakdownId), commandCalls.unstageCandidateCall(parsed));
      await refetchIfAlreadyApplied(envelope);
      return unstageResult(parsed, envelope);
    },
    reconcileUnstageCandidate: async (command) => {
      const parsed = unstageCandidateCommandSchema.parse(command);
      const envelope = await runCommand(sourceKey(parsed.sourceBreakdownId), commandCalls.reconcileUnstageCandidateCall(parsed));
      await refetchIfAlreadyApplied(envelope);
      return unstageResult(parsed, envelope);
    },
    changeStagedType,
    placeStagedCandidate: async (command) => {
      const parsed = stagedPlacementCommandSchema.parse(command);
      const envelope = await runCommand(scratchKey(parsed.scratchBitId), commandCalls.placeStagedCall(parsed));
      await refetchIfAlreadyApplied(envelope);
      return placementResult(parsed, envelope);
    },
    reconcileStagedPlacement: async (command) => {
      const parsed = stagedPlacementCommandSchema.parse(command);
      const envelope = await runCommand(scratchKey(parsed.scratchBitId), commandCalls.reconcileStagedPlacementCall(parsed));
      await refetchIfAlreadyApplied(envelope);
      return placementResult(parsed, envelope);
    },
    placeDirectBreakdown: async (command) => {
      const parsed = directPlacementCommandSchema.parse(command);
      const envelope = await runCommand(scratchKey(parsed.scratchBitId), commandCalls.placeDirectCall(parsed));
      await refetchIfAlreadyApplied(envelope);
      return placementResult(parsed, envelope);
    },
    reconcileDirectPlacement: async (command) => {
      const parsed = directPlacementCommandSchema.parse(command);
      const envelope = await runCommand(scratchKey(parsed.scratchBitId), commandCalls.reconcileDirectPlacementCall(parsed));
      await refetchIfAlreadyApplied(envelope);
      return placementResult(parsed, envelope);
    },
    undoStagedPlacement: async (command) => {
      const parsed = stagedPlacementUndoCommandSchema.parse(command);
      const envelope = await runCommand(scratchKey(parsed.sourceSnapshot.scratchBitId), commandCalls.undoStagedCall(parsed));
      await refetchIfAlreadyApplied(envelope);
      return undoResult(parsed, envelope);
    },
    reconcileStagedPlacementUndo: async (command) => {
      const parsed = stagedPlacementUndoCommandSchema.parse(command);
      const envelope = await runCommand(scratchKey(parsed.sourceSnapshot.scratchBitId), commandCalls.reconcileStagedUndoCall(parsed));
      await refetchIfAlreadyApplied(envelope);
      return undoResult(parsed, envelope);
    },
    undoDirectPlacement: async (command) => {
      const parsed = directPlacementUndoCommandSchema.parse(command);
      const envelope = await runCommand(scratchKey(parsed.sourceSnapshot.scratchBitId), commandCalls.undoDirectCall(parsed));
      await refetchIfAlreadyApplied(envelope);
      return undoResult(parsed, envelope);
    },
    reconcileDirectPlacementUndo: async (command) => {
      const parsed = directPlacementUndoCommandSchema.parse(command);
      const envelope = await runCommand(scratchKey(parsed.sourceSnapshot.scratchBitId), commandCalls.reconcileDirectUndoCall(parsed));
      await refetchIfAlreadyApplied(envelope);
      return undoResult(parsed, envelope);
    },
    archiveScratch: async (command) => {
      const parsed = archiveScratchCommandSchema.parse(command);
      return archiveResult(parsed, await runCommand(scratchKey(parsed.scratchBitId), commandCalls.archiveScratchCall(parsed)));
    },
    classifyArchiveScratchRecovery: async (recovery) => {
      const parsed = pendingOperationRecoverySchema.parse(recovery);
      try {
        const envelope = await runCommand(scratchKey(parsed.scratchBitId), commandCalls.classifyRecoveryCall(parsed));
        const status =
          envelope.status === "applied" || envelope.status === "not_applied" ? envelope.status : "conflict";
        return {
          operationId: parsed.operationId,
          status,
          scratch: view().bits.get(parsed.scratchBitId) ?? null,
        };
      } catch {
        // No answer is not a classification: the caller keeps the operation unresolved.
        return { operationId: parsed.operationId, outcome: "unknown" };
      }
    },
    keepScratchDone: (command) => settleScratch("complete", command),
    reopenScratch: (command) => settleScratch("active", command),
    trashScratch: async (command) => {
      const parsed = trashScratchCommandSchema.parse(command);
      const envelope = await runCommand(scratchKey(parsed.scratchBitId), commandCalls.trashScratchCall(parsed));
      await refetchIfAlreadyApplied(envelope);
      return trashResult(parsed, envelope);
    },
    reconcileTrashScratch: async (command) => {
      const parsed = trashScratchCommandSchema.parse(command);
      const envelope = await runCommand(scratchKey(parsed.scratchBitId), commandCalls.reconcileTrashScratchCall(parsed));
      await refetchIfAlreadyApplied(envelope);
      return trashResult(parsed, envelope);
    },
  };

  const store: DataStore = { ...ordinary, ...commands, ...reads };
  return store;
}
