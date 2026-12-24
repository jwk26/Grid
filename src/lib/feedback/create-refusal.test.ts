import { describe, expect, it, vi } from "vitest";
import { ZodError } from "zod";
import { baseEntities } from "@/lib/db/boundary-cases";
import { nodeToRow } from "@/lib/db/row-mapping";
import { SnapshotStore, type Envelope } from "@/lib/db/snapshot-store";
import type { GriddoSupabaseClient } from "@/lib/db/supabase-client";
import { createSupabaseStore } from "@/lib/db/supabase-store";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { createToastRows } from "@/lib/copy/feedback";
import { markReported } from "@/lib/db/write-failure";
import { classifyCreateRefusal, ideaRefusalLine, reportCreateRefusal, reportLateCreateRefusal } from "./create-refusal";

const showToastIn = vi.hoisted(() => vi.fn());
const showActionToast = vi.hoisted(() => vi.fn());
vi.mock("@/lib/feedback/toast", async (original) => ({ ...(await original<object>()), showToastIn, showActionToast }));
/** The sentences raised, each with its language. */
const told = () => showToastIn.mock.calls.map(([language, row, ...args]) => [language, row.key, row.single(...args)]);
const FAILED = ["ko", createToastRows("ko").failed.key, "'A'을(를) 만들지 못했어요."];

const NODE_CREATE = { title: "A", target: "Home", kind: "node" } as const;
const BIT_CREATE = { title: "A", target: "Work", kind: "bit" } as const;

// A store whose every call is answered by the server with `rejection` (the envelope the database
// functions return), so the error the dialog receives is the one the store really throws.
function refusingStore(rejection: NonNullable<Envelope["rejection"]>) {
  const USER = "00000000-0000-4000-8000-0000000000aa";
  const NODE = "00000000-0000-4000-8000-000000000001";
  const envelope: Envelope = { status: "rejected", result: null, changes: {}, rejection };
  const rpc = vi.fn(() => Promise.resolve({ data: envelope, error: null, status: 200 }));
  const client = { rpc } as unknown as GriddoSupabaseClient;
  const snapshot = new SnapshotStore({
    fetchSnapshot: async () => ({
      nodes: [nodeToRow({ ...baseEntities.node, id: NODE }, USER)],
      bits: [],
      chunks: [],
      scratch_breakdowns: [],
      staged_candidates: [],
    }),
    requestTimeoutMs: 1_000,
  });
  const store = createSupabaseStore(snapshot, () => client);
  const createNode = () =>
    store
      .createNode(
        { title: "A", color: "hsl(1, 1%, 1%)", icon: "Folder", deadline: 9, deadlineAllDay: false, parentId: NODE, level: 1, x: 0, y: 0 },
        { report: false },
      )
      .catch((error: unknown) => error);
  const createBit = () =>
    store
      .createBit(
        { title: "A", description: "", icon: "check", deadline: 9, deadlineAllDay: false, priority: null, parentId: NODE, x: 0, y: 0 },
        { report: false },
      )
      .catch((error: unknown) => error);
  return { createNode, createBit };
}

describe("classifyCreateRefusal", () => {
  it("stays on the dialog, with no line, for an offline attempt", () => {
    expect(classifyCreateRefusal(new WriteOfflineError(), NODE_CREATE)).toEqual({ outcome: "stay" });
  });

  it("names the limit for an account-limit refusal", () => {
    const error = new WriteRejectedError("account_limit", { code: "account_limit", table: "bits", limit: 500 });
    expect(classifyCreateRefusal(error, BIT_CREATE)).toEqual({
      outcome: "line",
      text: "This account has reached its limit of 500 Bits.",
    });
  });

  it.each(["cell_taken", "account_missing", "rejected"])(
    "gives %s, which a retry can change, the try-again line",
    (code) => {
      const error = new WriteRejectedError(code, { code });
      expect(classifyCreateRefusal(error, NODE_CREATE)).toEqual({
        outcome: "line",
        text: "Couldn't create “A”. Try again.",
      });
    },
  );

  it.each(["invalid_target", "parent_inactive", "not_found"])(
    "says the target can't hold it for %s, refused by the server, without Try again",
    async (code) => {
      const { createNode, createBit } = refusingStore({ code });
      expect(classifyCreateRefusal(await createNode(), NODE_CREATE)).toEqual({
        outcome: "line",
        text: "Couldn't create “A”. “Home” can't hold it.",
      });
      expect(classifyCreateRefusal(await createBit(), BIT_CREATE)).toEqual({
        outcome: "line",
        text: "Couldn't create “A”. “Work” can't hold it.",
      });
    },
  );

  it("falls back to the try-again line when the target is not known", () => {
    const error = new WriteRejectedError("parent_inactive", { code: "parent_inactive" });
    expect(classifyCreateRefusal(error, { title: "A", target: null, kind: "bit" })).toEqual({
      outcome: "line",
      text: "Couldn't create “A”. Try again.",
    });
  });

  it("gives the server's deadline refusal the dialog's deadline line, Node and Bit", async () => {
    const nodeSide = refusingStore({ code: "deadline_exceeds_parent", table: "nodes" });
    expect(classifyCreateRefusal(await nodeSide.createNode(), NODE_CREATE)).toEqual({
      outcome: "line",
      text: "Node deadline cannot exceed parent deadline.",
    });
    const bitSide = refusingStore({ code: "deadline_exceeds_parent", table: "nodes" });
    expect(classifyCreateRefusal(await bitSide.createBit(), BIT_CREATE)).toEqual({
      outcome: "line",
      text: "Bit deadline cannot exceed parent deadline.",
    });
  });

  it("names the limit for a server account-limit refusal", async () => {
    const { createBit } = refusingStore({ code: "account_limit", table: "bits", limit: 500 });
    expect(classifyCreateRefusal(await createBit(), BIT_CREATE)).toEqual({
      outcome: "line",
      text: "This account has reached its limit of 500 Bits.",
    });
  });

  it("shows the line when an unknown outcome was rolled back or is not known", () => {
    for (const kept of [false, null]) {
      expect(classifyCreateRefusal(new WriteOutcomeUnknownError(kept), NODE_CREATE)).toEqual({
        outcome: "line",
        text: "Couldn't create “A”. Try again.",
      });
    }
  });

  it("closes the dialog when the unknown outcome was kept", () => {
    expect(classifyCreateRefusal(new WriteOutcomeUnknownError(true), NODE_CREATE)).toEqual({ outcome: "kept" });
  });

  it("gives an API error the try-again line, never its raw message", () => {
    expect(classifyCreateRefusal(new Error("create_bit failed: JWT expired"), BIT_CREATE)).toEqual({
      outcome: "line",
      text: "Couldn't create “A”. Try again.",
    });
  });

  it("leaves a validation error to the caller", () => {
    const error = new ZodError([]);
    expect(classifyCreateRefusal(error, NODE_CREATE)).toEqual({ outcome: "other", error });
  });
});

describe("a refusal after the dialog was closed", () => {
  it.each([
    ["a refusal", new WriteRejectedError("refused", { code: "invalid_target" }), true],
    ["an outcome that was rolled back", new WriteOutcomeUnknownError(false), true],
    ["one that was kept", new WriteOutcomeUnknownError(true), false],
    ["offline", new WriteOfflineError(), false],
    ["a failure that was told", markReported(new Error("told")), false],
  ])("%s", (_name, error, isTold) => {
    for (const report of [reportLateCreateRefusal, reportCreateRefusal]) {
      showToastIn.mockClear();
      report(error, "A");
      expect(told()).toEqual(isTold ? [FAILED] : []);
    }
  });

  it("says of each one that did not settle that its save could not be confirmed, not that it failed", () => {
    for (const report of [reportLateCreateRefusal, reportCreateRefusal]) {
      showToastIn.mockClear();
      showActionToast.mockClear();
      report(new WriteOutcomeUnknownError(null), "독서 모임");
      report(new WriteOutcomeUnknownError(null), "치과");
      // The account was left meanwhile: nobody is told.
      report(markReported(new WriteOutcomeUnknownError(null)), "등산");
      expect(told()).toEqual([]);
      // Each a toast of its own, so none hides another's name.
      expect(showActionToast.mock.calls.map(([{ language, row, args, action }]) => [language, row.single(...args), action])).toEqual([
        ["ko", "'독서 모임'이 저장됐는지 확인하지 못했어요.", undefined],
        ["ko", "'치과'가 저장됐는지 확인하지 못했어요.", undefined],
      ]);
    }
  });

  it.each([
    ["nodes", 500, "'A'을(를) 만들지 못했어요. 프로젝트가 가득 찼으니 안 쓰는 것을 지우고 휴지통을 비워 주세요."],
    ["bits", 2500, "'A'을(를) 만들지 못했어요. 할 일이 가득 찼으니 안 쓰는 것을 지우고 휴지통을 비워 주세요."],
  ])("says how to make room for %s where no window is left to say it", (table, limit, sentence) => {
    showToastIn.mockClear();
    reportCreateRefusal(new WriteRejectedError("account_limit", { code: "account_limit", table, limit }), "A");
    expect(told()).toEqual([["ko", "create-limit", sentence]]);
  });
});

describe("ideaRefusalLine", () => {
  const LIMIT = new WriteRejectedError("account_limit", { code: "account_limit", table: "bits", limit: 2500 });
  it.each([
    ["the account limit", LIMIT, "할 일과 아이디어가 가득 찼어요. 안 쓰는 것을 지우고 휴지통을 비워 주세요.", "You're out of room for tasks and ideas. Delete some and empty the Trash."],
    ["an outcome that did not settle", new WriteOutcomeUnknownError(null), "'독서 모임'이 저장됐는지 확인하지 못했어요.", "Couldn't confirm that '독서 모임' was saved."],
    ["one that was rolled back", new WriteOutcomeUnknownError(false), "저장하지 못했어요. 다시 시도해 주세요.", "Couldn't save it. Try again."],
    ["any other refusal", new WriteRejectedError("refused", { code: "not_found" }), "저장하지 못했어요. 다시 시도해 주세요.", "Couldn't save it. Try again."],
    ["a failure without an answer", new Error("Inbox not found"), "저장하지 못했어요. 다시 시도해 주세요.", "Couldn't save it. Try again."],
    ["offline, told by its toast", new WriteOfflineError(), null, null],
  ])("%s", (_, error, ko, en) => {
    expect(ideaRefusalLine(error, "독서 모임", "ko")).toBe(ko);
    expect(ideaRefusalLine(error, "독서 모임", "en")).toBe(en);
  });
});
