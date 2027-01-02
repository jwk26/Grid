import type { Rejection } from "@/lib/db/snapshot-store";

/**
 * Thrown when a deadline write would violate the parent–child deadline constraint.
 * A caller that asks about it sends with `report: false`.
 */
export class DeadlineConflictError extends Error {
  constructor(
    /** "child_exceeds_parent" — bit/chunk deadline > parent deadline */
    public readonly conflictType: "child_exceeds_parent",
    /** IDs of the conflicting items */
    public readonly conflictingIds: string[],
  ) {
    super("Deadline conflict");
    this.name = "DeadlineConflictError";
  }
}

/** A database function refused the write with a rule code (`rejected` envelope). Nothing was written. */
export class WriteRejectedError extends Error {
  constructor(
    message: string,
    public readonly rejection: Rejection,
  ) {
    super(message);
    this.name = "WriteRejectedError";
  }
}

/**
 * The call got no answer within the request timeout (or the connection failed before a
 * response), so the write may have committed. It is never resent; the snapshot is refetched.
 * `kept` says what that refetch showed for a write that was shown at once, for a restore, a promotion, a
 * permanent delete (a step's too) or Empty Trash: `true` the change is on the server, `false` it is not (the
 * view is rolled back; a restored item is still in Trash or in the Archive, or gone; a promoted Bit is still a
 * Bit; the deleted item is still there; something is left of what was in Trash), `null` not known (the refetch
 * settled nothing, or the write is another command, which does not wait for it).
 */
export class WriteOutcomeUnknownError extends Error {
  constructor(
    public readonly kept: boolean | null = null,
    message = "The outcome of the write is unknown",
  ) {
    super(message);
    this.name = "WriteOutcomeUnknownError";
  }
}

/**
 * A write attempted while the connection state is offline (SPEC §Connection states, F18). Nothing
 * was shown, sent or changed; the store has already told the feedback layer, so the error is marked
 * reported. A dialog keeps its input and stays open.
 */
export class WriteOfflineError extends Error {
  constructor() {
    super("Offline: the write was not sent");
    this.name = "WriteOfflineError";
  }
}
