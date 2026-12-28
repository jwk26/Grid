import { describe, expect, it, vi } from "vitest";
import {
  callCreateBit,
  callCreateNode,
  callEnsureAccount,
  callUpdateChunk,
  callUpdateNode,
  fetchSnapshotValue,
} from "@/lib/db/supabase-calls";
import { UnknownOutcomeError } from "@/lib/db/snapshot-store";
import type { GriddoSupabaseClient } from "@/lib/db/supabase-client";

const clientWith = (result: { data: unknown; error: { message: string } | null; status?: number }) => {
  const rpc = vi.fn(async () => result);
  return { client: { rpc } as unknown as GriddoSupabaseClient, rpc };
};

describe("supabase calls", () => {
  it("update_node sends snake_case changes only, with no reserved block", async () => {
    const { client, rpc } = clientWith({ data: { status: "applied", result: null, changes: {} }, error: null });
    await callUpdateNode(client, "id-1", { x: 3, deadlineAllDay: true, level: 2 } as never);
    expect(rpc).toHaveBeenCalledWith("update_node", {
      p_id: "id-1",
      p_changes: { x: 3, deadline_all_day: true },
    });
  });

  it("p_extend_parent is a key only when it is given", async () => {
    const { client, rpc } = clientWith({ data: { status: "applied", result: null, changes: {} }, error: null });
    const values = {} as never;
    await callUpdateNode(client, "id-1", { x: 3 });
    await callUpdateNode(client, "id-1", { x: 3 }, false);
    await callCreateNode(client, "id-1", values);
    await callCreateNode(client, "id-1", values, true);
    await callCreateBit(client, "id-1", values);
    await callCreateBit(client, "id-1", values, true);
    expect((rpc.mock.calls as unknown[][]).map(([name, args]) => [name, args])).toStrictEqual([
      ["update_node", { p_id: "id-1", p_changes: { x: 3 } }],
      ["update_node", { p_id: "id-1", p_changes: { x: 3 }, p_extend_parent: false }],
      ["create_node", { p_id: "id-1", p_values: {} }],
      ["create_node", { p_id: "id-1", p_values: {}, p_extend_parent: true }],
      ["create_bit", { p_id: "id-1", p_values: {} }],
      ["create_bit", { p_id: "id-1", p_values: {}, p_extend_parent: true }],
    ]);
  });

  it("p_place is a key only when it is given; first is a null inside it", async () => {
    const { client, rpc } = clientWith({ data: { status: "applied", result: null, changes: {} }, error: null });
    await callUpdateChunk(client, "id-1", { time: 5 }, false);
    await callUpdateChunk(client, "id-1", { time: 5 }, true, { after: "id-2" });
    await callUpdateChunk(client, "id-1", { time: 5 }, false, { after: null });
    const old = { p_id: "id-1", p_changes: { time: 5 }, p_extend_parent: false };
    expect((rpc.mock.calls as unknown[][]).map(([, args]) => args)).toStrictEqual([
      old,
      { ...old, p_extend_parent: true, p_place: { after: "id-2" } },
      { ...old, p_place: { after: null } },
    ]);
  });

  it("returns the envelope as sent by the server", async () => {
    const envelope = { status: "rejected", result: null, changes: {}, rejection: { code: "cell_taken" } };
    const { client } = clientWith({ data: envelope, error: null });
    expect(await callUpdateNode(client, "id-1", { x: 1 })).toEqual(envelope);
  });

  it("an API error is thrown, not returned", async () => {
    const { client } = clientWith({ data: null, error: { message: "boom" } });
    await expect(callUpdateNode(client, "id-1", { x: 1 })).rejects.toThrow(/boom/);
    await expect(fetchSnapshotValue(client)).rejects.toThrow(/get_snapshot failed/);
    await expect(callEnsureAccount(client)).rejects.toThrow(/ensure_account failed/);
  });

  it("a request that got no response (status 0) is an unknown outcome, not a failed write", async () => {
    const { client } = clientWith({ data: null, error: { message: "FetchError: Failed to fetch" }, status: 0 });
    await expect(callUpdateNode(client, "id-1", { x: 1 })).rejects.toBeInstanceOf(UnknownOutcomeError);
  });

  it.each([408, 502, 503, 504])("a gateway answer of %i is an unknown outcome, not a failed write", async (status) => {
    const { client } = clientWith({ data: null, error: { message: "Bad Gateway" }, status });
    await expect(callUpdateNode(client, "id-1", { x: 1 })).rejects.toBeInstanceOf(UnknownOutcomeError);
  });

  it.each([400, 401, 409, 500])("an answer of %i is a failed write", async (status) => {
    const { client } = clientWith({ data: null, error: { message: "nope" }, status });
    const error = await callUpdateNode(client, "id-1", { x: 1 }).catch((e: unknown) => e);
    expect(error).toBeInstanceOf(Error);
    expect(error).not.toBeInstanceOf(UnknownOutcomeError);
  });
});
