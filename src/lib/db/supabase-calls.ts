import type { Database, Json } from "@/lib/db/database.types";
import type { RestoreUndo } from "@/lib/db/datastore";
import {
  nodePatchToRow,
  type BitCreateRow,
  type BitPatchRow,
  type ChunkCreateRow,
  type ChunkPatchRow,
  type NodeCreateRow,
  type NodePatch,
  type PullRow,
} from "@/lib/db/row-mapping";
import type { ChunkPlace } from "@/lib/db/schema";
import { UnknownOutcomeError, type Envelope } from "@/lib/db/snapshot-store";
import type { GriddoSupabaseClient } from "@/lib/db/supabase-client";

// The Supabase calls the snapshot store is given (Task 217 wires get_snapshot and update_node;
// later tasks add one wrapper per function). An API error is thrown, so the store treats it as
// an `error` outcome; a rule violation arrives as an envelope with `rejected`.

export async function fetchSnapshotValue(client: GriddoSupabaseClient): Promise<unknown> {
  const { data, error } = await client.rpc("get_snapshot");
  if (error) throw new Error(`get_snapshot failed: ${error.message}`);
  return data;
}

export type Functions = Database["public"]["Functions"];
export type Args<Name extends keyof Functions> = Functions[Name]["Args"];

// Statuses that say the request may have reached the database without an answer coming back: no
// response at all (0), a request timeout (408) and a gateway that lost the upstream (502, 503,
// 504). A rule violation or a database error has its own status and is a definite failure.
const NO_ANSWER_STATUSES: ReadonlySet<number> = new Set([0, 408, 502, 503, 504]);

// One call, one function (SCHEMA §Exposed functions). An API error is thrown, so the store
// treats it as a failed write; a request that got no response is an unknown outcome.
// postgrest-js reports that case as an error with status 0 instead of throwing, and the write
// may have committed.
export async function callWrite(
  client: GriddoSupabaseClient,
  name: keyof Functions,
  args: Record<string, unknown>,
): Promise<Envelope> {
  const rpc = client.rpc as unknown as (
    fn: string,
    args: Record<string, unknown>,
  ) => Promise<{ data: unknown; error: { message: string } | null; status: number }>;
  const { data, error, status } = await rpc.call(client, name, args);
  if (error && NO_ANSWER_STATUSES.has(status)) {
    throw new UnknownOutcomeError(`${name} got no answer (${status}): ${error.message}`);
  }
  if (error) throw new Error(`${name} failed: ${error.message}`);
  return data as unknown as Envelope;
}

export const callEnsureAccount = (client: GriddoSupabaseClient) =>
  callWrite(client, "ensure_account", {} satisfies Args<"ensure_account">);

export const callCancelAccountDeletion = (client: GriddoSupabaseClient) =>
  callWrite(client, "cancel_account_deletion", {});

export const callDeleteMyAccount = (client: GriddoSupabaseClient) => callWrite(client, "delete_my_account", {});

// What to do about the parent's deadline, sent only when it is given: for `update_node` left out and
// `false` differ (SCHEMA Hook 2).
const extendArg = (extendParent: boolean | undefined) =>
  extendParent === undefined ? {} : { p_extend_parent: extendParent };

// What the deadline takes along, sent only when something is named: a call without it does what it
// did before.
const pullArg = (pull: PullRow | undefined) => (pull === undefined ? {} : { p_pull: pull });

export const callUpdateNode = (
  client: GriddoSupabaseClient,
  id: string,
  patch: NodePatch,
  extendParent?: boolean,
  pull?: PullRow,
) =>
  callWrite(client, "update_node", {
    p_id: id,
    p_changes: nodePatchToRow(patch),
    ...extendArg(extendParent),
    ...pullArg(pull),
  } satisfies Args<"update_node">);

export const callCreateNode = (
  client: GriddoSupabaseClient,
  id: string,
  values: NodeCreateRow,
  extendParent?: boolean,
) =>
  callWrite(client, "create_node", {
    p_id: id,
    p_values: values,
    ...extendArg(extendParent),
  } satisfies Args<"create_node">);

export const callCreateBit = (
  client: GriddoSupabaseClient,
  id: string,
  values: BitCreateRow,
  extendParent?: boolean,
) =>
  callWrite(client, "create_bit", {
    p_id: id,
    p_values: values,
    ...extendArg(extendParent),
  } satisfies Args<"create_bit">);

export const callUpdateBit = (
  client: GriddoSupabaseClient,
  id: string,
  changes: BitPatchRow,
  extendParent: boolean,
  pull?: PullRow,
) =>
  callWrite(client, "update_bit", {
    p_id: id,
    p_changes: changes,
    p_extend_parent: extendParent,
    ...pullArg(pull),
  } satisfies Args<"update_bit">);

export const callCreateChunk = (client: GriddoSupabaseClient, id: string, values: ChunkCreateRow) =>
  callWrite(client, "create_chunk", { p_id: id, p_values: values } satisfies Args<"create_chunk">);

export const callUpdateChunk = (
  client: GriddoSupabaseClient,
  id: string,
  changes: ChunkPatchRow,
  extendParent: boolean,
  place?: ChunkPlace,
) =>
  callWrite(client, "update_chunk", {
    p_id: id,
    p_changes: changes,
    p_extend_parent: extendParent,
    // Sent only when it is given: a call without it does what it did before.
    ...(place === undefined ? {} : { p_place: place }),
  } satisfies Args<"update_chunk">);

export const callDeleteChunk = (client: GriddoSupabaseClient, id: string) =>
  callWrite(client, "delete_chunk", { p_id: id } satisfies Args<"delete_chunk">);

export const callReorderChunks = (client: GriddoSupabaseClient, bitId: string, chunkIds: readonly string[]) =>
  callWrite(client, "reorder_chunks", {
    p_bit_id: bitId,
    p_chunk_ids: [...chunkIds],
  } satisfies Args<"reorder_chunks">);

export const callSetFavorite = (client: GriddoSupabaseClient, nodeId: string, position: number | null) =>
  // The generated type of a function argument is never null; the function takes a null position.
  callWrite(client, "set_favorite", { p_node_id: nodeId, p_position: position as number } satisfies Args<"set_favorite">);

// Lifecycle: every function here takes only the id.
type IdFunction =
  | "soft_delete_node"
  | "soft_delete_bit"
  | "hard_delete_node"
  | "hard_delete_bit"
  | "archive_node"
  | "archive_bit"
  | "restore_node"
  | "restore_bit"
  | "unarchive_node"
  | "unarchive_bit"
  | "promote_bit_to_node";
export const callById = (client: GriddoSupabaseClient, name: IdFunction, id: string) =>
  callWrite(client, name, { p_id: id });

export const callUndoTrashNode = (client: GriddoSupabaseClient, id: string, deletedAt: number) =>
  callWrite(client, "undo_trash_node", { p_id: id, p_deleted_at: deletedAt } satisfies Args<"undo_trash_node">);

export const callUndoRestore = (client: GriddoSupabaseClient, undo: RestoreUndo) =>
  // The generated type of a jsonb argument knows no readonly list.
  callWrite(client, "undo_restore", { p_undo: undo as unknown as Json } satisfies Args<"undo_restore">);

export const callUndoArchiveNode = (client: GriddoSupabaseClient, id: string, archivedAt: number) =>
  callWrite(client, "undo_archive_node", { p_id: id, p_archived_at: archivedAt } satisfies Args<"undo_archive_node">);

export const callEmptyTrash = (client: GriddoSupabaseClient) => callWrite(client, "empty_trash", {});

export const callCleanupExpiredTrash = (client: GriddoSupabaseClient) =>
  callWrite(client, "cleanup_expired_trash", {});
