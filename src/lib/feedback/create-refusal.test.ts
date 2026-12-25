import { describe, expect, it, vi } from "vitest";
import { baseEntities } from "@/lib/db/boundary-cases";
import { nodeToRow } from "@/lib/db/row-mapping";
import { SnapshotStore, type Envelope } from "@/lib/db/snapshot-store";
import type { GriddoSupabaseClient } from "@/lib/db/supabase-client";
import { createSupabaseStore } from "@/lib/db/supabase-store";
import { WriteOfflineError, WriteOutcomeUnknownError, WriteRejectedError } from "@/lib/db/write-errors";
import { createToastRows, toastCopy } from "@/lib/copy/feedback";
import { markReported } from "@/lib/db/write-failure";
import { editRefusal, ideaRefusalLine, reportCreateRefusal, reportLateCreateRefusal, reportLateEditRefusal, windowRefusal } from "./create-refusal";

const showToast = vi.hoisted(() => vi.fn());
const showNamedToast = vi.hoisted(() => vi.fn());
const showActionToast = vi.hoisted(() => vi.fn());
vi.mock("@/lib/feedback/toast", async (original) => ({ ...(await original<object>()), showToast, showNamedToast, showActionToast }));
/** The sentences raised, each with its language. */
const told = () => showNamedToast.mock.calls.map(([language, row, ...args]) => [language, row.key, row.single(...args)]);
const FAILED = ["ko", createToastRows("ko").failed.key, "'A'을(를) 만들지 못했어요."];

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

describe("windowRefusal", () => {
  const line = (error: unknown, kind: "node" | "bit") => windowRefusal(error, { title: "A", kind }, "ko")?.text;
  it.each([
    ["invalid_target", "이곳에는 프로젝트를 만들 수 없어요.", "이 프로젝트에는 만들 수 없어요. 다른 프로젝트를 골라 주세요."],
    ["parent_inactive", "이곳에는 프로젝트를 만들 수 없어요.", "이 프로젝트에는 만들 수 없어요. 다른 프로젝트를 골라 주세요."],
    ["not_found", "이곳에는 프로젝트를 만들 수 없어요.", "이 프로젝트에는 만들 수 없어요. 다른 프로젝트를 골라 주세요."],
    ["cell_taken", "만들지 못했어요. 다시 시도해 주세요.", "만들지 못했어요. 다시 시도해 주세요."],
  ])("words the server's %s by the kind", async (code, project, task) => {
    const { createNode, createBit } = refusingStore({ code });
    expect(line(await createNode(), "node")).toBe(project);
    expect(line(await createBit(), "bit")).toBe(task);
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
      showNamedToast.mockClear();
      report(error, "A");
      expect(told()).toEqual(isTold ? [FAILED] : []);
    }
  });

  it("says of each one that did not settle that its save could not be confirmed, not that it failed", () => {
    for (const report of [reportLateCreateRefusal, reportCreateRefusal]) {
      showNamedToast.mockClear();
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
    showNamedToast.mockClear();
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

describe("editRefusal", () => {
  const rejected = (code: string) => new WriteRejectedError("no", { code });
  const line = (error: unknown, isMove = false) => editRefusal(error, { title: "우유", isMove }, "ko");
  it("names the project only when the task was sent to it", () => {
    expect(line(rejected("parent_inactive"), true)).toMatchObject({ text: "이 프로젝트로 옮길 수 없어요. 다른 프로젝트를 골라 주세요.", isTargetGone: true });
    expect(line(rejected("not_found"))).toMatchObject({ text: "저장하지 못했어요. 다시 시도해 주세요.", isTargetGone: false });
    expect(line(rejected("cell_taken"), true)).toMatchObject({ text: "저장하지 못했어요. 다시 시도해 주세요.", isTargetGone: false });
  });
  it("does not say try again of a save that may be there, and nothing offline", () => {
    expect(line(new WriteOutcomeUnknownError(null))).toMatchObject({ text: "'우유'가 저장됐는지 확인하지 못했어요.", isUnsettled: true });
    expect(line(new WriteOfflineError())).toBeNull();
  });
  it("tells a late one by its toast, an unsettled one as such, and one that was told not again", () => {
    showActionToast.mockClear();
    showToast.mockClear();
    reportLateEditRefusal(rejected("cell_taken"), "우유");
    expect(showToast).toHaveBeenCalledExactlyOnceWith(toastCopy.rolledBackEdit, "우유");
    reportLateEditRefusal(new WriteOutcomeUnknownError(null), "우유");
    reportLateEditRefusal(markReported(new Error("told")), "우유");
    expect(showToast).toHaveBeenCalledOnce();
    expect(showActionToast).toHaveBeenCalledOnce();
  });
});
