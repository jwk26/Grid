import type { ScratchDoneCommand } from "@/lib/db/datastore";
import type { Bit } from "@/lib/db/schema";

// The verdict of a Keep as done or a Reopen whose outcome is unknown, judged from the account read again (SCHEMA atomic
// command matrix, both rows). Neither has a reconcile function. A pure function, so a later screen can judge again
// from a later read.

/** The status that the command gives: `complete` for Keep as done, `active` for Reopen. */
export type ScratchDoneTarget = Bit["status"];

export type ScratchDoneVerdict = "applied" | "not_applied" | "conflict";

export function scratchDoneVerdict(
  to: ScratchDoneTarget,
  command: Pick<ScratchDoneCommand, "scratchBitId" | "expectedVersion">,
  scratch: Bit | undefined,
): ScratchDoneVerdict {
  // Gone, in Trash or archived is a later change: the command would be refused there, whatever its version is.
  if (!scratch || scratch.id !== command.scratchBitId || scratch.deletedAt !== null || scratch.archivedAt !== null) {
    return "conflict";
  }
  if (scratch.status === to) return scratch.version === command.expectedVersion + 1 ? "applied" : "conflict";
  return scratch.version === command.expectedVersion ? "not_applied" : "conflict";
}
