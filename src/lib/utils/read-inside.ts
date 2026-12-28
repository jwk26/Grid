import type { DataStore } from "@/lib/db/datastore";
import { idsInside } from "@/lib/utils/ids-inside";
import type { LiveRows } from "@/lib/utils/pull-deadlines";

type Reads = Pick<DataStore, "getAllActiveNodes" | "getAllActiveBits" | "getChunks">;

/** What the pulling window looks through for an item: the live projects and tasks, and the steps of the tasks inside. */
export async function readInside(store: Reads, { kind, id }: { kind: "node" | "bit"; id: string }): Promise<LiveRows> {
  // A task holds steps alone.
  if (kind === "bit") return { nodes: [], bits: [], chunks: await store.getChunks(id) };
  const [nodes, bits] = await Promise.all([store.getAllActiveNodes(), store.getAllActiveBits()]);
  const inside = new Set(idsInside(id, nodes, bits));
  const chunks = await Promise.all(bits.filter((bit) => inside.has(bit.id)).map((bit) => store.getChunks(bit.id)));
  return { nodes, bits, chunks: chunks.flat() };
}
