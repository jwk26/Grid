import type { Language } from "@/lib/locale/language";
import type { FavoritePlace } from "@/lib/utils/favorites";
import type {
  Node,
  CreateNode,
  UpdateNode,
  Bit,
  CreateBit,
  UpdateBit,
  Chunk,
  ChunkPlace,
  ChunkPlaceByDate,
  CreateChunk,
  PullInBit,
  PullInNode,
  ScratchBreakdown,
  StagedCandidate,
  RepositoryOperationCommand,
  RepositoryOperationResult,
  RepositoryOperationStatus,
  PendingOperationRecovery,
  UnknownRepositoryOperationOutcome,
} from "@/lib/db/schema";

type RestoreUndoEntry<Parent> = Readonly<{
  id: string;
  parent_id: Parent;
  x: number;
  y: number;
  deleted_at: number | null;
  archived_at: number | null;
}>;

/**
 * How everything that a restore brought back stood before it, for `undoRestore()` (SCHEMA Hook 5, "The Undo of a
 * restore"). `id` is the item, from the Archive the topmost Node that came back. Handed back as it came and
 * never stored.
 */
export type RestoreUndo = Readonly<{
  state: "trash" | "archive";
  id: string;
  nodes: readonly RestoreUndoEntry<string | null>[];
  bits: readonly RestoreUndoEntry<string>[];
}>;

/**
 * What a restore did. `undo` is null when it wrote nothing: another tab had restored the item already.
 * `wentHome`: it came out of the Archive to Home, since the Node above it is in the Archive or in Trash.
 */
export type RestoreResult = Readonly<{ undo: RestoreUndo | null; wentHome: boolean }>;

/**
 * What the Undo of an archive did. `wentHome` is the id of the Node that came out to Home, since the one above it
 * is in Trash, or null. It is the topmost Node that came back: the one that was asked for, or one above it, which
 * then has that one inside.
 */
export type UndoArchiveResult = Readonly<{ wentHome: string | null }>;

export type AddBreakdownCommand = RepositoryOperationCommand<{
  breakdownId: string;
  scratchBitId: string;
  scratchExpectedVersion: number;
  content: string;
}>;

/**
 * The rule a `rejected` answer names (SCHEMA §Result envelope). Only the Supabase store sets it;
 * `account_limit` carries `table` and `limit` so the rejected state can show its reason.
 */
export type CommandRejection = Readonly<{ code: string; table?: string; limit?: number }>;

export type AddBreakdownResult = RepositoryOperationResult<{
  status: RepositoryOperationStatus;
  breakdown: ScratchBreakdown | null;
  scratch: Bit | null;
  rejection?: CommandRejection;
}>;

export type SaveScratchTitleCommand = RepositoryOperationCommand<{
  scratchBitId: string;
  expectedVersion: number;
  baseTitle: string;
  title: string;
}>;

export type SaveScratchTitleResult = RepositoryOperationResult<{
  status: RepositoryOperationStatus;
  scratch: Bit | null;
}>;

export type SaveBreakdownCommand = RepositoryOperationCommand<{
  breakdownId: string;
  expectedVersion: number;
  baseContent: string;
  baseOrder: number;
  content: string;
  order: number;
}>;

export type SaveBreakdownResult = RepositoryOperationResult<{
  status: RepositoryOperationStatus;
  breakdown: ScratchBreakdown | null;
  candidate: StagedCandidate | null;
  scratch: Bit | null;
}>;

export type DeleteBreakdownCommand = RepositoryOperationCommand<{
  breakdownId: string;
  expectedVersion: number;
  scratchBitId: string;
  scratchExpectedVersion: number;
}>;

export type DeleteBreakdownResult = RepositoryOperationResult<{
  status: RepositoryOperationStatus;
  breakdown: ScratchBreakdown | null;
  candidate: StagedCandidate | null;
  scratch: Bit | null;
}>;

export type StageCandidateCommand = RepositoryOperationCommand<{
  candidateId: string;
  scratchBitId: string;
  sourceBreakdownId: string;
  sourceExpectedVersion: number;
  resultType: StagedCandidate["resultType"];
}>;

export type StageCandidateResult = RepositoryOperationResult<{
  status: RepositoryOperationStatus;
  candidate: StagedCandidate | null;
  source: ScratchBreakdown | null;
  scratch: Bit | null;
}>;

export type UnstageCandidateCommand = RepositoryOperationCommand<{
  candidateId: string;
  candidateExpectedVersion: number;
  sourceBreakdownId: string;
  sourceExpectedVersion: number;
}>;

export type UnstageCandidateResult = RepositoryOperationResult<{
  status: RepositoryOperationStatus;
  candidate: StagedCandidate | null;
  source: ScratchBreakdown | null;
}>;

export type ChangeStagedTypeCommand = RepositoryOperationCommand<{
  candidateId: string;
  candidateExpectedVersion: number;
  sourceBreakdownId: string;
  sourceExpectedVersion: number;
  resultType: StagedCandidate["resultType"];
}>;

/**
 * The answer of Change staged type. With no reconcile function, an unknown outcome is settled by
 * the snapshot refetch and classified by the matrix rule (`applied`, `not_applied` or `conflict`);
 * when that read does not settle it, the answer is `unknown`, never a resend.
 */
export type ChangeStagedTypeResult =
  | RepositoryOperationResult<{
      status: RepositoryOperationStatus;
      candidate: StagedCandidate | null;
      source: ScratchBreakdown | null;
      rejection?: CommandRejection;
    }>
  | UnknownRepositoryOperationOutcome;

export type PlacementCommandBase = RepositoryOperationCommand<{
  resultId: string;
  scratchBitId: string;
  sourceBreakdownId: string;
  sourceExpectedVersion: number;
  resultType: "node" | "bit";
  title: string;
  targetParentId: string | null;
  expectedAncestorIds: readonly string[];
  x: number;
  y: number;
}>;

export type StagedPlacementCommand = PlacementCommandBase & Readonly<{
  candidateId: string;
  candidateExpectedVersion: number;
}>;

export type DirectPlacementCommand = PlacementCommandBase;

export type PlacementResult = RepositoryOperationResult<{
  status: RepositoryOperationStatus;
  result: Node | Bit | null;
  source: ScratchBreakdown | null;
  candidate: StagedCandidate | null;
  rejection?: CommandRejection;
}>;

export type PlacementUndoCommandBase = RepositoryOperationCommand<{
  resultSnapshot: Node | Bit;
  sourceSnapshot: ScratchBreakdown;
}>;

export type StagedPlacementUndoCommand = PlacementUndoCommandBase & Readonly<{
  candidateSnapshot: StagedCandidate;
}>;

export type DirectPlacementUndoCommand = PlacementUndoCommandBase;

export type PlacementUndoResult = RepositoryOperationResult<{
  status: RepositoryOperationStatus;
  result: Node | Bit | null;
  source: ScratchBreakdown | null;
  candidate: StagedCandidate | null;
}>;

export type ScratchArchiveEligibility = Readonly<{
  eligible: boolean;
  scratch: Bit | null;
  consumedCount: number;
  unconsumedCount: number;
  stagedCandidateCount: number;
}>;

export type ArchiveScratchCommand = RepositoryOperationCommand<{
  scratchBitId: string;
  expectedVersion: number;
  callerAssertion: Readonly<{
    addDraftClear: true;
    titleBlockerClear: true;
  }>;
}>;

export type ArchiveScratchResult = RepositoryOperationResult<{
  status: RepositoryOperationStatus;
  scratch: Bit | null;
}>;

export type ArchiveScratchRecoveryResult =
  | RepositoryOperationResult<{
      status: "applied" | "not_applied" | "conflict";
      scratch: Bit | null;
    }>
  | UnknownRepositoryOperationOutcome;

/** Keep as done and Reopen (Phase 77): the idea at the version that the caller saw. */
export type ScratchDoneCommand = RepositoryOperationCommand<{
  scratchBitId: string;
  expectedVersion: number;
}>;

/** The answer of both. An unknown outcome is judged from the account read again, or is `unknown`; never a resend. */
export type ScratchDoneResult =
  | RepositoryOperationResult<{
      status: RepositoryOperationStatus;
      scratch: Bit | null;
      rejection?: CommandRejection;
    }>
  | UnknownRepositoryOperationOutcome;

export type TrashScratchCandidate = Readonly<{
  candidateId: string;
  candidateExpectedVersion: number;
  sourceBreakdownId: string;
  sourceExpectedVersion: number;
}>;

export type TrashScratchCommand = RepositoryOperationCommand<{
  scratchBitId: string;
  expectedVersion: number;
  /** The candidates that a question showed, compared by the server; left out, nothing is compared (Hook 4). They stay. */
  candidates?: readonly TrashScratchCandidate[];
}>;

export type TrashScratchResult = RepositoryOperationResult<{
  status: RepositoryOperationStatus;
  scratch: Bit | null;
  candidates: StagedCandidate[];
}>;

export type AggregateHardDeleteResult =
  | { status: "deleted" }
  | {
      status: "integrity_cleanup_required";
      candidates: StagedCandidate[];
    };

export type LiveObserver<T> = {
  next?: (value: T) => void;
  error?: (error: unknown) => void;
};

export type LiveSubscription = { unsubscribe(): void };

/** The subscribe shape hooks observe a live read through. */
export type LiveObservable<T> = {
  subscribe(observer: LiveObserver<T>): LiveSubscription;
};

/**
 * The answer to a deadline conflict (SCHEMA Hook 2): the call also extends the parent record's
 * deadline (a Bit's Node, a Chunk's Bit) in the same write, instead of failing.
 */
export type ExtendParentOption = Readonly<{
  extendParent?: boolean;
}>;

export type ReportOption = Readonly<{
  /** `false`: the caller tells a refusal itself. The offline toast is always the store's. */
  report?: boolean;
  /** The language of the offline toast; today's English without it. */
  language?: Language;
}>;

/**
 * A create (SCHEMA Hook 2, "From Phase 63"). `extendParent`: the parent Node gets the item's
 * deadline when that is later, in the same call; without it such a create is refused with a
 * `DeadlineConflictError`. `id`: the caller picks the id, so it can name the item before the answer.
 */
export type CreateItemOption = ReportOption & Pick<ExtendParentOption, "extendParent"> & Readonly<{ id?: string }>;

/**
 * The deadlines inside that go along with an earlier one, in the same call (SCHEMA Hook 2,
 * scenario 2): each with its new date, which the caller works out, none later than the item's own
 * new deadline. Everything shows at once and is rolled back together. What another tab moved,
 * finished or deleted meanwhile is left as it is and is no error. A call with a list names the
 * item's deadline too, also when it does not change.
 */
export type PullOption<List> = Readonly<{ pull?: List }>;

/**
 * What a Node's update does about its parent Node's deadline. Left out, it is not looked at (the
 * breadcrumb's date, a move by drag), so from Phase 65 an edit window always passes one of the
 * two. `refuse`: a `DeadlineConflictError`, for a window that asks, with `report: false`.
 * `extend`: the parent gets the Node's deadline in the same call. Either counts only when the call
 * changes the deadline or the parent, so a Node that is already later can still be renamed.
 */
export type UpdateNodeOption = ReportOption & PullOption<PullInNode> & Readonly<{ parentDeadline?: "refuse" | "extend" }>;

/**
 * The place that a Chunk takes together with its new date, in the same call (SCHEMA Hook 3, "A step's place with its
 * date"). Both show at once and are rolled back together. Only with a `time`.
 * `{ by: "date" }`: where its date puts it, chosen as the request goes out, after the earlier writes of its Bit's
 * Chunks; a Chunk in `waiting` counts as undated, and where no row moves no place is sent. While the rows may be behind
 * what the server has, it waits for a read; when none comes, nothing is sent and the write fails.
 * `{ after }`: right after that Chunk of its Bit, or first with `null`, always sent. When the named Chunk is gone by
 * then, the date is saved and the order stays, and it is no error.
 */
export type PlaceOption = Readonly<{ place?: ChunkPlace | ChunkPlaceByDate }>;

export interface DataStore {
  /**
   * Re-runs `read` against this store on every data change and emits each
   * result. The first result is emitted without waiting for a change.
   */
  liveRead<T>(read: (store: DataStore) => Promise<T>): LiveObservable<T>;

  // --- Nodes ---
  getNode(id: string): Promise<Node | undefined>;
  getNodes(parentId: string | null): Promise<Node[]>;
  /** `options.report: false`: the caller shows a refusal itself (the create window), so the store reports none. */
  createNode(data: CreateNode, options?: CreateItemOption): Promise<Node>;
  updateNode(id: string, data: UpdateNode, options?: UpdateNodeOption): Promise<void>;
  softDeleteNode(id: string): Promise<void>;
  restoreNode(id: string): Promise<RestoreResult>;
  /**
   * The Undo of a move to Trash, which gave the Node this `deletedAt`: brings back what is left of that move,
   * or nothing, also when something inside has brought the Node back already (SCHEMA Hook 5).
   */
  undoTrashNode(id: string, deletedAt: number): Promise<void>;
  /** After a lost answer `WriteOutcomeUnknownError.kept` says whether the row is gone; `hardDeleteBit()` too. */
  hardDeleteNode(id: string): Promise<AggregateHardDeleteResult>;
  /**
   * Permanently deletes every trashed Node closure and trashed Bit in one write (Hook 6), then reads the account
   * again before it resolves, since another tab may have deleted what is still listed here. After a lost answer
   * `kept` is `true` when nothing is left of what this tab listed in Trash at the call.
   */
  emptyTrash(): Promise<AggregateHardDeleteResult>;
  cleanupExpiredTrash(): Promise<AggregateHardDeleteResult>;

  getAllActiveNodes(): Promise<Node[]>;

  // --- Bits ---
  getBit(id: string): Promise<Bit | undefined>;
  getBits(parentId: string): Promise<Bit[]>;
  getBitsForNode(nodeId: string): Promise<Bit[]>;
  getAllActiveBits(): Promise<Bit[]>;
  /** `options.id`: the caller picks the id, so it can register it before the new Bit shows (Inbox capture). */
  createBit(data: CreateBit, options?: CreateItemOption): Promise<Bit>;
  updateBit(id: string, data: UpdateBit, options?: ExtendParentOption & ReportOption & PullOption<PullInBit>): Promise<void>;
  softDeleteBit(id: string): Promise<void>;
  restoreBit(id: string): Promise<RestoreResult>;
  hardDeleteBit(id: string): Promise<AggregateHardDeleteResult>;

  // --- Lifecycle ---
  archiveNode(id: string): Promise<void>;
  archiveBit(id: string): Promise<void>;
  /** After a lost answer `kept` says whether the item is neither archived nor in Trash; `unarchiveBit()` too. */
  unarchiveNode(id: string): Promise<RestoreResult>;
  /**
   * The Undo of a restore, with the value that the restore answered: the item is back in Trash or in the
   * Archive with its former times, or nothing is written when it was changed since (SCHEMA Hook 5).
   */
  undoRestore(undo: RestoreUndo): Promise<void>;
  /**
   * The Undo of an archive, which gave the Node this `archivedAt`: the Node comes back with every archived one
   * above it, or nothing is written when it is live or was archived again since (SCHEMA Hook 11).
   */
  undoArchiveNode(id: string, archivedAt: number): Promise<UndoArchiveResult>;
  unarchiveBit(id: string): Promise<void>;

  // --- Favorites (called through `use-favorites.ts`) ---
  /**
   * Puts the Node at `place` among the account's other Favorites as they show (from 0, capped at the
   * end), at the last of the places shown (`lastOf`), or removes it with `null`. One request, shown at
   * once. The calls of one account go in turn, and the place sent is counted when its turn comes, from
   * what was meant: after which Favorite. A move whose Node is no Favorite by then is not sent.
   */
  setFavorite(nodeId: string, place: FavoritePlace): Promise<void>;

  // --- Authoritative Inbox Scratch Archive ---
  getScratchArchiveEligibility(scratchBitId: string): Promise<ScratchArchiveEligibility>;
  archiveScratch(command: ArchiveScratchCommand): Promise<ArchiveScratchResult>;
  classifyArchiveScratchRecovery(
    recovery: PendingOperationRecovery,
  ): Promise<ArchiveScratchRecoveryResult>;

  // --- An idea kept as done (Phase 77) ---
  /**
   * Keeps an idea as done: every row placed, at least one, no candidate (SCHEMA Hook 15). It then takes no other change
   * until `reopenScratch()`. No component or hook calls either until Phase 79. A refusal is an answer, not a throw,
   * and so is an unknown outcome, judged from the account read again (`scratchDoneVerdict`). When the account was left
   * before the answer, the call throws an error that is marked as reported.
   */
  keepScratchDone(command: ScratchDoneCommand): Promise<ScratchDoneResult>;
  /** Opens a done idea again, with the answers of `keepScratchDone()`. */
  reopenScratch(command: ScratchDoneCommand): Promise<ScratchDoneResult>;

  // --- Authoritative Inbox Scratch Trash ---
  trashScratch(command: TrashScratchCommand): Promise<TrashScratchResult>;
  reconcileTrashScratch(command: TrashScratchCommand): Promise<TrashScratchResult>;

  // --- System Node Seeding ---
  /**
   * Idempotently ensures the Inbox and Archive View system nodes exist.
   * Creates a missing role hidden from the Grid; an existing one that is trashed, archived or
   * on the Grid becomes active and hidden (Phase 62). None takes a cell.
   */
  ensureSystemNodes(): Promise<void>;

  // --- Scratch Breakdowns ---
  getScratchBreakdowns(scratchBitId: string): Promise<ScratchBreakdown[]>;
  /** Every Breakdown row of the account, in `id` order. */
  getAllScratchBreakdowns(): Promise<ScratchBreakdown[]>;
  /** Staged Candidates of one Scratch, in `id` order. */
  getStagedCandidates(scratchBitId: string): Promise<StagedCandidate[]>;
  /** Every staged Candidate of the account, in `id` order. */
  getAllStagedCandidates(): Promise<StagedCandidate[]>;

  // --- Authoritative Inbox Breakdown Commands ---
  addBreakdown(command: AddBreakdownCommand): Promise<AddBreakdownResult>;
  reconcileAddBreakdown(command: AddBreakdownCommand): Promise<AddBreakdownResult>;
  saveScratchTitle(
    command: SaveScratchTitleCommand,
  ): Promise<SaveScratchTitleResult>;
  reconcileSaveScratchTitle(
    command: SaveScratchTitleCommand,
  ): Promise<SaveScratchTitleResult>;
  saveBreakdown(command: SaveBreakdownCommand): Promise<SaveBreakdownResult>;
  reconcileSaveBreakdown(
    command: SaveBreakdownCommand,
  ): Promise<SaveBreakdownResult>;
  deleteBreakdown(command: DeleteBreakdownCommand): Promise<DeleteBreakdownResult>;
  reconcileDeleteBreakdown(
    command: DeleteBreakdownCommand,
  ): Promise<DeleteBreakdownResult>;

  // --- Authoritative Inbox Staging Commands ---
  stageCandidate(command: StageCandidateCommand): Promise<StageCandidateResult>;
  reconcileStageCandidate(
    command: StageCandidateCommand,
  ): Promise<StageCandidateResult>;
  unstageCandidate(
    command: UnstageCandidateCommand,
  ): Promise<UnstageCandidateResult>;
  reconcileUnstageCandidate(
    command: UnstageCandidateCommand,
  ): Promise<UnstageCandidateResult>;
  /**
   * Changes a staged candidate's type in place (Phase 58). No component or hook calls it until
   * the 아이디어 screen phase. An unknown outcome is answered, not thrown: the store classifies the
   * settled refetch (`changeStagedTypeVerdict`) or answers `{ outcome: "unknown" }`.
   */
  changeStagedType(command: ChangeStagedTypeCommand): Promise<ChangeStagedTypeResult>;

  // --- Authoritative Inbox Placement Commands ---
  placeStagedCandidate(command: StagedPlacementCommand): Promise<PlacementResult>;
  reconcileStagedPlacement(command: StagedPlacementCommand): Promise<PlacementResult>;
  placeDirectBreakdown(command: DirectPlacementCommand): Promise<PlacementResult>;
  reconcileDirectPlacement(command: DirectPlacementCommand): Promise<PlacementResult>;

  // --- Authoritative Inbox Placement Undo Commands ---
  undoStagedPlacement(command: StagedPlacementUndoCommand): Promise<PlacementUndoResult>;
  reconcileStagedPlacementUndo(
    command: StagedPlacementUndoCommand,
  ): Promise<PlacementUndoResult>;
  /**
   * The Undo verdict of a placement, judged from the stored account rows. Sends no request, so a
   * live read may call it on every change; the reconcile methods stay for an unknown outcome.
   */
  getPlacementUndoTruth(
    command: DirectPlacementUndoCommand | StagedPlacementUndoCommand,
  ): Promise<PlacementUndoResult>;
  undoDirectPlacement(command: DirectPlacementUndoCommand): Promise<PlacementUndoResult>;
  reconcileDirectPlacementUndo(
    command: DirectPlacementUndoCommand,
  ): Promise<PlacementUndoResult>;

  // --- Chunks ---
  getChunks(bitId: string): Promise<Chunk[]>;
  createChunk(data: CreateChunk, options?: ReportOption): Promise<Chunk>;
  updateChunk(id: string, data: Partial<Chunk>, options?: ExtendParentOption & ReportOption & PlaceOption): Promise<void>;
  /** Writes `order` 0..n-1 in the given sequence; the list must be exactly the Bit's Chunks. */
  reorderChunks(bitId: string, chunkIds: readonly string[], options?: ReportOption): Promise<void>;
  deleteChunk(id: string): Promise<void>;

  // --- Queries ---
  getActiveGridContents(parentId: string | null): Promise<{ nodes: Node[]; bits: Bit[] }>;
  /** Every active Node and Bit, system Nodes and Scratches too, and the Chunks of those Bits, by id. */
  getCalendarItems(): Promise<{ nodes: Node[]; bits: Bit[]; chunks: Chunk[] }>;
  getTrashedItems(): Promise<{ nodes: Node[]; bits: Bit[] }>;
  getArchivedItems(): Promise<{ nodes: Node[]; bits: Bit[] }>;
  searchAll(query: string): Promise<Array<{
    /** A Scratch is its own type, not a Bit; the system Nodes are left out. */
    type: "node" | "bit" | "chunk" | "scratch";
    item: Node | Bit | Chunk;
    /** A Chunk's is its Bit's. */
    mtime: number;
    parentPath: string[];
    parentNodeId?: string;
    parentBitId?: string;
    grandparentNodeId?: string;
  }>>;
  getGridOccupancy(parentId: string | null): Promise<Set<string>>;
  promoteBitToNode(bitId: string): Promise<Node>;
}

/**
 * `DataStore.liveRead` on the current store. Hooks import this; the store is
 * resolved on subscribe, and unsubscribing before it resolves subscribes nothing.
 */
export function liveRead<T>(read: (store: DataStore) => Promise<T>): LiveObservable<T> {
  return {
    subscribe(observer) {
      let closed = false;
      let inner: LiveSubscription | null = null;
      getDataStore().then(
        (store) => {
          if (closed) return;
          inner = store.liveRead(read).subscribe(observer);
        },
        (error: unknown) => {
          if (!closed) observer.error?.(error);
        },
      );
      return {
        unsubscribe() {
          closed = true;
          inner?.unsubscribe();
          inner = null;
        },
      };
    },
  };
}

// The in-flight promise is cached, so callers that ask before the account is ready share one
// store.
let dataStorePromise: Promise<DataStore> | null = null;

async function createDataStore(): Promise<DataStore> {
  // Production store (Phase 45): the Supabase store over the account snapshot. It exists once
  // entry has made a session, prepared the account and loaded the snapshot.
  const [{ getSessionController }, { createSupabaseStore }, { reportWriteFailure }, { getConnectionMonitor }, { reportOfflineWrite }] =
    await Promise.all([
      import("@/lib/auth/session"),
      import("@/lib/db/supabase-store"),
      import("@/lib/feedback/write-failure-toast"),
      import("@/lib/db/connection"),
      import("@/lib/feedback/offline-write"),
    ]);
  // A rolled-back ordinary write is reported here, once, as a toast (SPEC §Toasts). While offline
  // an ordinary write is stopped before it shows or sends anything (SPEC §Connection states).
  const monitor = getConnectionMonitor();
  const storeOptions = {
    reportFailure: reportWriteFailure,
    isOffline: monitor.isOffline,
    reportOffline: reportOfflineWrite,
  };
  const controller = getSessionController();
  await controller.whenReady();
  if (process.env.NODE_ENV === "development") {
    // Development state switch (feedback F30): the ordinary writes are injected at the Supabase
    // client, below the pending layer; the Inbox commands at the DataStore.
    const [{ withDevInjection, withDevClient }, { getSupabaseClient }] = await Promise.all([
      import("@/lib/dev/state-switch"),
      import("@/lib/db/supabase-client"),
    ]);
    return withDevInjection(createSupabaseStore(controller.store, withDevClient(getSupabaseClient), storeOptions));
  }
  return createSupabaseStore(controller.store, undefined, storeOptions);
}

export function getDataStore(): Promise<DataStore> {
  dataStorePromise ??= createDataStore().catch((error: unknown) => {
    // A failed start is not kept: the next caller tries again.
    dataStorePromise = null;
    throw error;
  });
  return dataStorePromise;
}
