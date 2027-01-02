import { describe, expect, it } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { scratchDoneVerdict, type ScratchDoneTarget } from "@/lib/db/scratch-done-verdict";
import type { Bit } from "@/lib/db/schema";

// SCHEMA atomic command matrix, Keep as done and Reopen: the wanted status at the next version is applied, the other one
// at the exact version is not applied, anything else is a conflict.

const command = { scratchBitId: baseEntities.bit.id, expectedVersion: 5 };
const idea = (change: Partial<Bit>): Bit => ({ ...baseEntities.bit, version: 5, ...change });

describe.each([["complete", "active"], ["active", "complete"]] as [ScratchDoneTarget, Bit["status"]][])(
  "scratchDoneVerdict to %s",
  (to, from) => {
    it.each<[string, Partial<Bit>, string]>([
      ["the wanted status at the next version", { status: to, version: 6 }, "applied"],
      ["the other status at the exact version", { status: from, version: 5 }, "not_applied"],
      ["the wanted status at the exact version", { status: to, version: 5 }, "conflict"],
      ["the wanted status two versions on", { status: to, version: 7 }, "conflict"],
      ["the other status at the next version", { status: from, version: 6 }, "conflict"],
      ["the other status at an older version", { status: from, version: 4 }, "conflict"],
      ["applied, then in Trash", { status: to, version: 7, deletedAt: 9 }, "conflict"],
      ["in Trash at the next version", { status: to, version: 6, deletedAt: 9 }, "conflict"],
      ["in Trash at the exact version", { status: from, version: 5, deletedAt: 9 }, "conflict"],
      ["archived at the exact version", { status: from, version: 5, archivedAt: 9 }, "conflict"],
      ["archived at the next version", { status: to, version: 6, archivedAt: 9 }, "conflict"],
      ["another idea", { id: baseEntities.node.id, status: to, version: 6 }, "conflict"],
    ])("%s", (_label, change, verdict) => {
      expect(scratchDoneVerdict(to, command, idea(change))).toBe(verdict);
    });

    it("an idea that is gone is a conflict", () => {
      expect(scratchDoneVerdict(to, command, undefined)).toBe("conflict");
    });
  },
);
