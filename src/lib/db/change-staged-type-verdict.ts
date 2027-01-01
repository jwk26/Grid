import type { ChangeStagedTypeCommand } from "@/lib/db/datastore";
import type { Bit, ScratchBreakdown, StagedCandidate } from "@/lib/db/schema";

// The verdict of a Change staged type whose outcome is unknown, judged from the account rows alone
// (SCHEMA atomic command matrix, Change staged type). There is no reconcile function: after an
// unknown outcome the store refetches the snapshot and classifies the candidate, its source and
// their Scratch by this rule. A pure function, so a later screen can judge again from a later read.

export type ChangeStagedTypeRows = Readonly<{
  /** The Scratch of the source. */
  scratch: Bit | undefined;
  candidate: StagedCandidate | undefined;
  source: ScratchBreakdown | undefined;
}>;

export type ChangeStagedTypeVerdict = "applied" | "not_applied" | "conflict";

type Command = Pick<
  ChangeStagedTypeCommand,
  "candidateId" | "candidateExpectedVersion" | "sourceBreakdownId" | "sourceExpectedVersion" | "resultType"
>;

export function changeStagedTypeVerdict(command: Command, rows: ChangeStagedTypeRows): ChangeStagedTypeVerdict {
  const { scratch, candidate, source } = rows;
  // Both rows must still be the pair the command names: the staged candidate of that source and
  // the unconsumed source. Anything else (either row gone, another link, a placed source) is a
  // later change, so a conflict.
  if (
    candidate === undefined ||
    source === undefined ||
    candidate.id !== command.candidateId ||
    candidate.sourceBreakdownId !== command.sourceBreakdownId ||
    candidate.lifecycle !== "staged" ||
    source.id !== command.sourceBreakdownId ||
    source.consumedAt !== null
  ) {
    return "conflict";
  }
  if (
    candidate.version === command.candidateExpectedVersion + 1 &&
    candidate.resultType === command.resultType &&
    source.version === command.sourceExpectedVersion + 1
  ) {
    return "applied";
  }
  // At its exact base version the candidate's type is by definition the one before the command. Not applied says that
  // it may be sent again: not under a Scratch that is done, in Trash (where it keeps its candidates, Hook 4) or
  // archived, which the server refuses.
  const open = scratch?.status === "active" && scratch.deletedAt === null && scratch.archivedAt === null;
  if (open && candidate.version === command.candidateExpectedVersion && source.version === command.sourceExpectedVersion) {
    return "not_applied";
  }
  return "conflict";
}
