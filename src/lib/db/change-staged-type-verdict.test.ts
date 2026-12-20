import { describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { changeStagedTypeVerdict } from "@/lib/db/change-staged-type-verdict";
import type { ScratchBreakdown, StagedCandidate } from "@/lib/db/schema";

// The matrix rule (SCHEMA atomic command matrix, Change staged type): the candidate at the next
// version with the intended type plus the source at the next version = applied; both at their
// exact base versions = not applied; anything else = conflict.

const command = {
  candidateId: baseEntities.stagedCandidate.id,
  candidateExpectedVersion: 2,
  sourceBreakdownId: baseEntities.scratchBreakdown.id,
  sourceExpectedVersion: 4,
  resultType: "bit" as const,
};

const before: StagedCandidate = { ...baseEntities.stagedCandidate, resultType: "node", version: 2 };
const sourceBefore: ScratchBreakdown = { ...baseEntities.scratchBreakdown, version: 4 };
const after: StagedCandidate = { ...before, resultType: "bit", version: 3, createdAt: 9, updatedAt: 9 };
const sourceAfter: ScratchBreakdown = { ...sourceBefore, version: 5 };

const verdict = (candidate: StagedCandidate | undefined, source: ScratchBreakdown | undefined) =>
  changeStagedTypeVerdict(command, { candidate, source });

describe("changeStagedTypeVerdict", () => {
  it("applied: the candidate at the next version with the intended type, the source at the next version", () => {
    expect(verdict(after, sourceAfter)).toBe("applied");
  });

  it("not applied: both rows at their exact base versions", () => {
    expect(verdict(before, sourceBefore)).toBe("not_applied");
  });

  it("not applied needs no type condition: at its base version the type is the one before", () => {
    // A command to the candidate's own type (refused by the server) left both rows untouched.
    expect(verdict({ ...before, resultType: "bit" }, sourceBefore)).toBe("not_applied");
  });

  it("conflict: either row missing (a later Unstage, placement or deletion)", () => {
    expect(verdict(undefined, sourceAfter)).toBe("conflict");
    expect(verdict(after, undefined)).toBe("conflict");
    expect(verdict(undefined, undefined)).toBe("conflict");
    expect(verdict(undefined, sourceBefore)).toBe("conflict");
  });

  it("conflict: one row moved and the other did not", () => {
    expect(verdict(after, sourceBefore)).toBe("conflict");
    expect(verdict(before, sourceAfter)).toBe("conflict");
  });

  it("conflict: the next version without the intended type", () => {
    expect(verdict({ ...after, resultType: "node" }, sourceAfter)).toBe("conflict");
  });

  it("conflict: versions further on (a placement then Undo, or a second change)", () => {
    expect(verdict({ ...after, version: 4 }, sourceAfter)).toBe("conflict");
    expect(verdict(after, { ...sourceAfter, version: 6 })).toBe("conflict");
    expect(verdict({ ...before, version: 1 }, sourceBefore)).toBe("conflict");
  });

  it("conflict: a consumed source, another source link, or rows of other ids", () => {
    expect(verdict(after, { ...sourceAfter, consumedAt: 9 })).toBe("conflict");
    expect(verdict(before, { ...sourceBefore, consumedAt: 9 })).toBe("conflict");
    const other = "00000000-0000-4000-8000-0000000000ff";
    expect(verdict({ ...after, sourceBreakdownId: other }, sourceAfter)).toBe("conflict");
    expect(verdict({ ...after, id: other }, sourceAfter)).toBe("conflict");
    expect(verdict(after, { ...sourceAfter, id: other })).toBe("conflict");
  });

  it("conflict: a candidate whose lifecycle is not staged", () => {
    expect(verdict({ ...after, lifecycle: "placed" as never }, sourceAfter)).toBe("conflict");
  });
});
