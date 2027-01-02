import { REQUEST_TIMEOUT_MS } from "@/lib/constants";
import { BackupSlot, parseBackupValue, type BackupValue } from "@/lib/backup/backup-slot";
import type { RequestResult } from "@/lib/db/connection-monitor";
import {
  bitFromRow,
  chunkFromRow,
  nodeFromRow,
  scratchBreakdownFromRow,
  stagedCandidateFromRow,
} from "@/lib/db/row-mapping";
import type { Bit, Chunk, Node, ScratchBreakdown, StagedCandidate } from "@/lib/db/schema";

// The account snapshot with a pending-write layer (SPEC Architecture Decision 19). Two layers:
// the server-confirmed base and an ordered list of pending writes. The view is the base with
// the pending writes applied on top. Envelope `changes` and refetches change only the base; a
// pending write leaves the list when it settles. In memory only: dropped on reload and sign-out.
// The shapes below (envelope, pending effect, outcome) are fixed in Phase 42; Phases 43-44 reuse
// them unchanged.

export type TableKey = "nodes" | "bits" | "chunks" | "scratchBreakdowns" | "stagedCandidates";
export type ChangeTable = "nodes" | "bits" | "chunks" | "scratch_breakdowns" | "staged_candidates";

const TABLE_BY_CHANGE: Record<ChangeTable, TableKey> = {
  nodes: "nodes",
  bits: "bits",
  chunks: "chunks",
  scratch_breakdowns: "scratchBreakdowns",
  staged_candidates: "stagedCandidates",
};
const TABLE_KEYS = Object.values(TABLE_BY_CHANGE);

type Entity = { id: string };
type Entities = {
  nodes: Node;
  bits: Bit;
  chunks: Chunk;
  scratchBreakdowns: ScratchBreakdown;
  stagedCandidates: StagedCandidate;
};
export type AccountView = { [K in TableKey]: ReadonlyMap<string, Entities[K]> };
type MutableView = { [K in TableKey]: Map<string, Entities[K]> };

// `deletion_requested_at` and `server_now` (epoch milliseconds) ride on `ensure_account()`'s
// `account_deleting` rejection (SCHEMA §Account deletion).
export type Rejection = {
  code: string;
  table?: string;
  limit?: number;
  /** With `grid_full` from `unarchive_node()` and `undo_archive_node()`: the full Grid is Home. */
  home?: true;
  deletion_requested_at?: number;
  server_now?: number;
};
export type ChangeRow = Record<string, unknown> & { id: string };
export type Changes = Partial<Record<ChangeTable, { upserted: ChangeRow[]; deleted: string[] }>>;
export type Envelope<Result = unknown> = {
  status: "applied" | "already_applied" | "not_applied" | "rejected" | "conflict";
  result: Result | null;
  changes: Changes;
  rejection?: Rejection;
};

// What a pending write shows in the view. `patch` is a partial camelCase record. A `rule` keeps what
// was meant: its patches are computed from the rows below it each time the view is, so an earlier write
// that fails takes nothing of it along, and so is its verdict after an unknown outcome.
export type PendingEffect =
  | { kind: "patch"; table: TableKey; id: string; patch: Record<string, unknown> }
  | { kind: "create"; table: TableKey; record: Entity & Record<string, unknown> }
  | { kind: "remove"; table: TableKey; id: string }
  | {
      kind: "rule";
      table: TableKey;
      id: string;
      patches: (below: AccountView) => ReadonlyArray<readonly [id: string, patch: Record<string, unknown>]>;
      isKept: (rows: AccountView) => boolean;
    };

/**
 * Sends a write's one request. `below` reads the rows under it: the base with the earlier pending
 * writes on top. `null` sends nothing, and the write ends as an error.
 */
export type SendRequest = (below: () => AccountView) => Promise<Envelope> | null;

export type PendingInfo = {
  id: number;
  table: TableKey;
  recordId: string;
  state: "queued" | "sent";
};

// applied: the server applied it (applied or already_applied). rejected: rolled back to the
// envelope's current rows (rejected, not_applied, conflict). error: the call threw; rolled back.
// unknown: no answer within the timeout; pending dropped, snapshot refetched, never resent.
export type WriteOutcome = {
  outcome: "applied" | "rejected" | "error" | "unknown";
  envelope?: Envelope;
  error?: unknown;
  /**
   * Unknown outcome only: the refetch that settles what the server has. `unsettled` means the
   * timed-out request was still open when the refetch answered, so that read may have come before
   * the write committed and says nothing either way.
   */
  refetched?: Promise<RefetchResult | "unsettled">;
};

export type StoreStatus =
  | { phase: "empty" }
  | { phase: "loading" }
  | { phase: "ready" }
  | { phase: "rejected"; code: string }
  | { phase: "failed" };

export type StoreState = {
  status: StoreStatus;
  view: AccountView;
  pending: readonly PendingInfo[];
};

export type RefetchResult = "applied" | "rejected" | "failed";

export type ParsedSnapshot =
  // `backup`: the snapshot's backup value; null is no row yet, undefined a value the server did not send.
  | { kind: "snapshot"; data: AccountView; backup: BackupValue | null | undefined }
  | { kind: "rejection"; code: string };

function emptyView(): MutableView {
  return {
    nodes: new Map(),
    bits: new Map(),
    chunks: new Map(),
    scratchBreakdowns: new Map(),
    stagedCandidates: new Map(),
  };
}

function mapRow(table: TableKey, row: ChangeRow): Entity {
  switch (table) {
    case "nodes":
      return nodeFromRow(row as never);
    case "bits":
      return bitFromRow(row as never);
    case "chunks":
      return chunkFromRow(row as never);
    case "scratchBreakdowns":
      return scratchBreakdownFromRow(row as never);
    case "stagedCandidates":
      return stagedCandidateFromRow(row as never);
  }
}

const CHANGE_TABLES = Object.keys(TABLE_BY_CHANGE) as ChangeTable[];

// A get_snapshot() value holding `rejection` is a rejection (SCHEMA Snapshot), never an empty
// account. A value that is neither is a failure.
export function parseSnapshotValue(value: unknown): ParsedSnapshot {
  if (typeof value !== "object" || value === null) throw new Error("get_snapshot returned no value");
  const record = value as Record<string, unknown>;
  const rejection = record.rejection as { code?: unknown } | undefined;
  if (rejection !== undefined) {
    if (typeof rejection.code !== "string") throw new Error("get_snapshot returned a malformed rejection");
    return { kind: "rejection", code: rejection.code };
  }
  const data = emptyView();
  for (const changeTable of CHANGE_TABLES) {
    const rows = record[changeTable];
    if (!Array.isArray(rows)) throw new Error(`get_snapshot value has no ${changeTable}`);
    const table = TABLE_BY_CHANGE[changeTable];
    for (const row of rows as ChangeRow[]) {
      (data[table] as Map<string, Entity>).set(row.id, mapRow(table, row));
    }
  }
  return { kind: "snapshot", data, backup: parseBackupValue(record.backup) };
}

function cloneView(view: AccountView): MutableView {
  const copy = emptyView();
  for (const table of TABLE_KEYS) {
    (copy[table] as Map<string, Entity>) = new Map(view[table] as ReadonlyMap<string, Entity>);
  }
  return copy;
}

// Envelope `changes` applied to a base, through row-mapping. Pure.
export function applyChanges(base: AccountView, changes: Changes): AccountView {
  const next = cloneView(base);
  for (const changeTable of CHANGE_TABLES) {
    const change = changes[changeTable];
    if (!change) continue;
    const table = TABLE_BY_CHANGE[changeTable];
    const map = next[table] as Map<string, Entity>;
    for (const id of change.deleted) map.delete(id);
    for (const row of change.upserted) {
      // Results for different records can arrive out of commit order: a row older than the base
      // row is ignored (tables with `version`; an equal version applies). SPEC Decision 19.
      const current = map.get(row.id) as { version?: number } | undefined;
      if (
        current?.version !== undefined &&
        typeof row.version === "number" &&
        row.version < current.version
      ) {
        continue;
      }
      map.set(row.id, mapRow(table, row));
    }
  }
  return next;
}

function applyEffects(base: AccountView, effects: readonly PendingEffect[]): AccountView {
  if (effects.length === 0) return base;
  const next = cloneView(base);
  for (const effect of effects) {
    const map = next[effect.table] as Map<string, Entity>;
    if (effect.kind === "patch") {
      const current = map.get(effect.id);
      if (current) map.set(effect.id, { ...current, ...effect.patch });
    } else if (effect.kind === "create") {
      map.set(effect.record.id, effect.record);
    } else if (effect.kind === "remove") {
      map.delete(effect.id);
    } else {
      for (const [id, patch] of effect.patches(next)) {
        const current = map.get(id);
        if (current) map.set(id, { ...current, ...patch });
      }
    }
  }
  return next;
}

// A command (Task 227) has no effect: it never shows in the view and never in `pending`; it only
// takes part in the send chain, the timeout and the reset rule.
// A write with several effects (a Chunk reorder) is one entry: its effects show and leave together,
// and `PendingInfo` holds the first effect's table and record.
type PendingEntry = Omit<PendingInfo, "table" | "recordId"> & {
  table: TableKey | null;
  recordId: string | null;
  effects: readonly PendingEffect[];
  /** Its send chains. */
  keys: readonly string[];
  /** The base as its request went out. */
  sentOn: AccountView | null;
};

const effectRecordId = (effect: PendingEffect) => (effect.kind === "create" ? effect.record.id : effect.id);

export type SnapshotStoreOptions = {
  fetchSnapshot: () => Promise<unknown>;
  requestTimeoutMs?: number;
  /** Told how each write request ended, once per request (SPEC §Connection states). */
  onRequestResult?: (result: RequestResult) => void;
  /**
   * Told when the server answers a read or a write with an account rejection (SCHEMA §Account
   * deletion): the account was deleted (`account_missing`) or is being deleted
   * (`account_deleting`). Not told for a store that was reset meanwhile.
   */
  onAccountRejection?: (code: AccountRejectionCode) => void;
  /** Told at each reset: the account the store held was left. */
  onReset?: () => void;
};

export type AccountRejectionCode = "account_missing" | "account_deleting";

export function isAccountRejectionCode(code: unknown): code is AccountRejectionCode {
  return code === "account_missing" || code === "account_deleting";
}

// Thrown by a send function when the request ended without an answer (the connection failed
// before a response). It is an unknown outcome like a timeout: the write may have committed.
export class UnknownOutcomeError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "UnknownOutcomeError";
  }
}

// A rejection that depends on the server's current state: the client's snapshot was probably
// behind, so the store refetches once after it. Not after account_limit, which a refetch
// cannot change, or invalid_input: a malformed argument, or a pull that no longer fits the item's
// deadline, which brings the item's present row itself (SPEC Decision 19).
const STATE_DEPENDENT_REJECTIONS = new Set([
  "not_found",
  "cell_taken",
  "parent_inactive",
  "grid_full",
  "invalid_target",
]);

const MAX_FETCH_ATTEMPTS = 5;
const TIMED_OUT = Symbol("timed out");

export class SnapshotStore {
  private readonly fetchSnapshot: () => Promise<unknown>;
  private readonly requestTimeoutMs: number;
  private readonly onRequestResult: ((result: RequestResult) => void) | undefined;
  private readonly onAccountRejection: ((code: AccountRejectionCode) => void) | undefined;
  private readonly onReset: (() => void) | undefined;
  private base: AccountView = emptyView();
  private status: StoreStatus = { phase: "empty" };
  private pending: PendingEntry[] = [];
  private state: StoreState;
  private readonly listeners = new Set<() => void>();
  private nextId = 1;
  private settledCount = 0;
  private inflight: Promise<RefetchResult> | null = null;
  // The tail of each record's send chain: a write waits for the one before it on the same record.
  private readonly chains = new Map<string, Promise<unknown>>();
  // The send chains of the writes after which the base may be behind the server, until a read has come: one without an
  // answer, one whose late answer was not taken, or a refusal that says other rows have changed.
  private readonly behind = new Set<string>();
  private epoch = 0;
  /** The account's backup state beside the view (SPEC §Account backup); not part of `StoreState`. */
  readonly backup = new BackupSlot();

  constructor(options: SnapshotStoreOptions) {
    this.fetchSnapshot = options.fetchSnapshot;
    this.requestTimeoutMs = options.requestTimeoutMs ?? REQUEST_TIMEOUT_MS;
    this.onRequestResult = options.onRequestResult;
    this.onAccountRejection = options.onAccountRejection;
    this.onReset = options.onReset;
    this.state = this.computeState();
  }

  // Stable between changes, so it works as a useSyncExternalStore snapshot.
  getState = (): StoreState => this.state;

  /** The rows the server last answered with, without any pending write shown on top. */
  getBase = (): AccountView => this.base;

  /** Goes up at each reset: an account was left, and answers to its requests no longer count. */
  getEpoch = (): number => this.epoch;

  subscribe = (listener: () => void): (() => void) => {
    this.listeners.add(listener);
    return () => this.listeners.delete(listener);
  };

  load(): Promise<RefetchResult> {
    return this.refetch();
  }

  // Loads the account. A read that started before a write settled is discarded and sent again,
  // so an older read never overwrites a newer result.
  refetch(): Promise<RefetchResult> {
    if (!this.inflight) {
      if (this.status.phase === "empty") this.setStatus({ phase: "loading" });
      const own: Promise<RefetchResult> = this.runFetch().finally(() => {
        // A fetch from before reset() must not clear the new session's in-flight fetch.
        if (this.inflight === own) this.inflight = null;
      });
      this.inflight = own;
    }
    return this.inflight;
  }

  private async runFetch(): Promise<RefetchResult> {
    const epoch = this.epoch;
    for (let attempt = 0; attempt < MAX_FETCH_ATTEMPTS; attempt += 1) {
      const settledAtStart = this.settledCount;
      let parsed: ParsedSnapshot;
      try {
        parsed = parseSnapshotValue(await this.fetchSnapshot());
      } catch {
        if (epoch === this.epoch && this.status.phase !== "ready") this.setStatus({ phase: "failed" });
        return "failed";
      }
      if (epoch !== this.epoch) return "failed";
      if (this.settledCount !== settledAtStart) continue;
      if (parsed.kind === "rejection") {
        this.base = emptyView();
        this.behind.clear();
        this.status = { phase: "rejected", code: parsed.code };
        this.publish();
        if (isAccountRejectionCode(parsed.code)) this.onAccountRejection?.(parsed.code);
        return "rejected";
      }
      this.base = parsed.data;
      this.behind.clear();
      if (parsed.backup !== undefined) this.backup.offer(parsed.backup, this.backup.getEpoch());
      this.status = { phase: "ready" };
      this.publish();
      return "applied";
    }
    if (epoch === this.epoch && this.status.phase !== "ready") this.setStatus({ phase: "failed" });
    return "failed";
  }

  // Shows `effect` at once and sends the write after the earlier writes to the same record have
  // settled, whatever their outcome. Never resent.
  // `key` names the send chain when one write shows several effects; a single effect chains on its
  // own record. Several keys are several chains: the write waits for the earlier ones on each, and
  // the later ones on each wait for it. `holds` names one of the keys whose next write needs rows that
  // are right: after an unknown outcome or a refusal it waits for the read that follows too, for one
  // request timeout at most. `needsRows` is asked by the write itself: its request is made from the rows
  // below it, so while one of its own chains is behind it waits for a read, starts one if there is none, and
  // is not sent when none comes within one request timeout.
  write(
    args:
      | { effect: PendingEffect; send: SendRequest }
      | { key: string | readonly string[]; effects: readonly PendingEffect[]; send: SendRequest; holds?: string; needsRows?: boolean },
  ): Promise<WriteOutcome> {
    if ("effects" in args) {
      if (args.effects.length === 0) throw new Error("A write with effects needs at least one");
      return this.enqueue(typeof args.key === "string" ? [args.key] : args.key, args.effects, args.send, args.holds, args.needsRows);
    }
    const { effect } = args;
    return this.enqueue([`${effect.table}:${effectRecordId(effect)}`], [effect], args.send);
  }

  // A write with no pending effect: the view stays at the base until the answer's `changes` reach
  // it (server-confirmed, Phase 45). Same send chain, timeout, unknown outcome and refetch rules
  // as `write`. `key` names the chain: the target record, the Scratch of an Inbox command, or one
  // account key. Several keys and `holds` are as in `write`.
  command(args: { key: string | readonly string[]; send: SendRequest; holds?: string }): Promise<WriteOutcome> {
    return this.enqueue(typeof args.key === "string" ? [args.key] : args.key, [], args.send, args.holds);
  }

  private enqueue(
    names: readonly string[],
    effects: readonly PendingEffect[],
    sendRequest: SendRequest,
    holds?: string,
    needsRows = false,
  ): Promise<WriteOutcome> {
    const keys = [...new Set(names)];
    const earlier = keys.map((key) => this.chains.get(key));
    const waits = earlier.filter((tail) => tail !== undefined);
    const turn = waits.length === 0 ? undefined : waits.length === 1 ? waits[0] : Promise.all(waits);
    const isBehind = () => keys.some((key) => this.behind.has(key));
    const previous: Promise<unknown> | undefined =
      needsRows && (turn !== undefined || isBehind())
        ? Promise.resolve(turn).then(() => {
            if (isBehind()) return this.withinLimit(this.refetch());
          })
        : turn;
    const sendOnRows: SendRequest = needsRows ? (below) => (isBehind() ? null : sendRequest(below)) : sendRequest;
    const first = effects[0];
    const entry: PendingEntry = {
      id: this.nextId++,
      table: first ? first.table : null,
      recordId: first ? effectRecordId(first) : null,
      state: previous ? "queued" : "sent",
      effects,
      keys,
      sentOn: null,
    };
    const shows = effects.length > 0;
    this.pending = [...this.pending, entry];
    if (shows) this.publish();

    // A write that waits behind an earlier one has its own deadline from the moment it queued: the
    // earlier request gets its full timeout and then as long again to end. If it still has not
    // ended, this write ends as an error that was never sent (no write, so not an unknown
    // outcome), leaves the list, and is skipped when its turn comes.
    let queueTimer: ReturnType<typeof setTimeout> | undefined;
    let abandon = () => {};
    const abandoned = new Promise<void>((resolve) => {
      abandon = resolve;
    });
    const expired = previous
      ? new Promise<WriteOutcome>((resolve) => {
          queueTimer = setTimeout(() => {
            if (entry.state !== "queued") return;
            this.drop(entry);
            abandon();
            resolve({ outcome: "error", error: new Error("The write timed out before it was sent") });
          }, 2 * this.requestTimeoutMs);
        })
      : null;

    const started = previous
      ? previous.then(() => {
          clearTimeout(queueTimer);
          return this.send(entry, sendOnRows);
        })
      : Promise.resolve(this.send(entry, sendOnRows));
    const answered = started.then((sent) => sent.outcome);
    const run = expired ? Promise.race([answered, expired]) : answered;
    // The next write to this record waits for the request itself to end, not for the timeout: a
    // later write cannot overtake a timed-out one on the server.
    const requestEnded: Promise<unknown> = started.then((sent) => sent.done);
    const readEnded = holds === undefined ? null : Promise.all([answered, requestEnded]).then(([{ outcome }]) => this.readAfter(outcome));
    keys.forEach((key, index) => {
      const ended = key === holds && readEnded ? readEnded : requestEnded;
      // A write on several chains that is given up unsent leaves each one waiting for its own
      // earlier write only: the request that held it up says nothing about the others.
      const own = keys.length > 1 ? Promise.race([ended, abandoned.then(() => earlier[index])]) : ended;
      const tail: Promise<unknown> = own.finally(() => {
        if (this.chains.get(key) === tail) this.chains.delete(key);
      });
      this.chains.set(key, tail);
    });
    return run;
  }

  // The read that an outcome started, once it has ended or has taken as long as a request may.
  private async readAfter(outcome: WriteOutcome["outcome"]): Promise<void> {
    if (outcome === "applied" || !this.inflight) return;
    await this.withinLimit(this.inflight);
  }

  private async withinLimit(read: Promise<unknown>): Promise<void> {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const limit = new Promise<void>((resolve) => {
      timer = setTimeout(resolve, this.requestTimeoutMs);
    });
    await Promise.race([read, limit]);
    clearTimeout(timer);
  }

  // The base may be behind for what this write's chains hold, until the read has come.
  private readAgain(entry: PendingEntry): Promise<RefetchResult> {
    for (const key of entry.keys) this.behind.add(key);
    return this.refetch();
  }

  // Takes a write that was never sent off the list.
  private drop(entry: PendingEntry): void {
    this.pending = this.pending.filter((item) => item.id !== entry.id);
    if (entry.effects.length > 0) this.publish();
  }

  // Starts the request now. `outcome` settles at the answer or at the timeout; `done` settles
  // when the request itself has ended. The pending write leaves the view at the timeout; a late
  // answer to a timed-out write is not applied to the base and triggers one refetch.
  private send(
    entry: PendingEntry,
    send: SendRequest,
  ): { outcome: Promise<WriteOutcome>; done: Promise<void> } {
    if (!this.pending.some((item) => item.id === entry.id)) {
      // A reset (sign-out) dropped the entry while it waited: it is never sent.
      return { outcome: Promise.resolve({ outcome: "error", error: new Error("store reset") }), done: Promise.resolve() };
    }
    if (entry.state === "queued") {
      entry.state = "sent";
      if (entry.effects.length > 0) this.publish();
    }
    const below = () =>
      applyEffects(
        this.base,
        this.pending.slice(0, this.pending.indexOf(entry)).flatMap((item) => item.effects),
      );
    entry.sentOn = this.base;
    let request: Promise<Envelope>;
    try {
      const started = send(below);
      if (started === null) {
        this.drop(entry);
        return { outcome: Promise.resolve({ outcome: "error", error: new Error("The write was not sent") }), done: Promise.resolve() };
      }
      request = Promise.resolve(started);
    } catch (error) {
      request = Promise.reject(error);
    }
    const epoch = this.epoch;
    let timedOut = false;
    // After an unknown outcome the request's own end (a late answer or a failure) discards any
    // fetch that started before it and sends one more, since that fetch may have read before the
    // write committed.
    const afterEnd: { refetch: Promise<RefetchResult> | null } = { refetch: null };
    const refetchAfterUnknown = () => {
      if (epoch !== this.epoch) return;
      this.settledCount += 1;
      afterEnd.refetch = this.readAgain(entry);
    };
    // A request that ends after the timeout was counted unreachable already: an answer, even an
    // API error, shows the server is up; a second "no answer" is not counted again.
    const done = request.then(
      () => {
        if (timedOut) this.onRequestResult?.("reachable");
      },
      (error: unknown) => {
        if (timedOut && !(error instanceof UnknownOutcomeError)) this.onRequestResult?.("reachable");
      },
    ).then(() => {
      if (timedOut) refetchAfterUnknown();
    });
    const outcome = (async (): Promise<WriteOutcome> => {
      let timer: ReturnType<typeof setTimeout> | undefined;
      try {
        const timeout = new Promise<typeof TIMED_OUT>((resolve) => {
          timer = setTimeout(() => resolve(TIMED_OUT), this.requestTimeoutMs);
        });
        const result = await Promise.race([request, timeout]);
        if (result === TIMED_OUT) {
          timedOut = true;
          this.onRequestResult?.("unreachable");
          this.settle(entry, null);
          if (epoch !== this.epoch) return { outcome: "unknown" };
          // The request is still open. Only a read that ran after it ended says what the server
          // has, so a refetch that answers before the request ended settles nothing. The write's chains
          // wait for that end, which marks them as behind.
          const first = this.refetch();
          const refetched = first.then(
            (): Promise<RefetchResult | "unsettled"> => afterEnd.refetch ?? Promise.resolve("unsettled" as const),
          );
          return { outcome: "unknown", refetched };
        }
        this.onRequestResult?.("reachable");
        this.settle(entry, result.changes);
        const outcome = result.status === "applied" || result.status === "already_applied" ? "applied" : "rejected";
        if (outcome === "rejected" && isAccountRejectionCode(result.rejection?.code) && epoch === this.epoch) {
          this.onAccountRejection?.(result.rejection.code);
        }
        if (
          outcome === "rejected" &&
          result.rejection &&
          STATE_DEPENDENT_REJECTIONS.has(result.rejection.code) &&
          epoch === this.epoch
        ) {
          void this.readAgain(entry);
        }
        return { outcome, envelope: result };
      } catch (error) {
        this.settle(entry, null);
        this.onRequestResult?.(error instanceof UnknownOutcomeError ? "unreachable" : "reachable");
        if (error instanceof UnknownOutcomeError) {
          return { outcome: "unknown", error, refetched: epoch === this.epoch ? this.readAgain(entry) : undefined };
        }
        return { outcome: "error", error };
      } finally {
        clearTimeout(timer);
      }
    })();
    return { outcome, done };
  }

  // The write leaves the list and its changes reach the base in one step, so the view never shows
  // a half state.
  private settle(entry: PendingEntry, changes: Changes | null): void {
    // A reset (sign-out) dropped the entry: a late answer must not reach the new session's base.
    if (!this.pending.some((item) => item.id === entry.id)) return;
    this.pending = this.pending.filter((item) => item.id !== entry.id);
    this.settledCount += 1;
    const known = changes && this.withoutGone(changes, entry.sentOn);
    if (known) this.base = applyChanges(this.base, known);
    this.publish();
    if (known !== changes) void this.readAgain(entry);
  }

  // An answer does not bring back a row that was there as its request went out and that a read or another answer has
  // taken away since, as when another tab made a project of the task. The same object when it holds no such row.
  private withoutGone(changes: Changes, sentOn: AccountView | null): Changes {
    const known: Changes = { ...changes };
    let isLeftOut = false;
    for (const changeTable of CHANGE_TABLES) {
      const change = changes[changeTable];
      const table = TABLE_BY_CHANGE[changeTable];
      const upserted = change?.upserted.filter(({ id }) => !sentOn?.[table].has(id) || this.base[table].has(id));
      if (!change || !upserted || upserted.length === change.upserted.length) continue;
      known[changeTable] = { ...change, upserted };
      isLeftOut = true;
    }
    return isLeftOut ? known : changes;
  }

  reset(): void {
    this.epoch += 1;
    this.base = emptyView();
    this.status = { phase: "empty" };
    this.pending = [];
    this.behind.clear();
    this.chains.clear();
    this.inflight = null;
    this.backup.reset();
    this.publish();
    this.onReset?.();
  }

  private setStatus(status: StoreStatus): void {
    this.status = status;
    this.publish();
  }

  private computeState(): StoreState {
    const shown = this.pending.filter(
      (entry): entry is PendingEntry & { table: TableKey; recordId: string } => entry.effects.length > 0,
    );
    return {
      status: this.status,
      view: applyEffects(
        this.base,
        shown.flatMap((entry) => entry.effects),
      ),
      pending: shown.map(({ id, table, recordId, state }) => ({ id, table, recordId, state })),
    };
  }

  private publish(): void {
    this.state = this.computeState();
    for (const listener of [...this.listeners]) listener();
  }
}
