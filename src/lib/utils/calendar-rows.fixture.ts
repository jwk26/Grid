import { baseEntities } from "@/lib/db/boundary-cases";
import type { Bit, Chunk, Node } from "@/types";

// Rows for the tests of what the Calendar holds.

export const node = (id: string, over: Partial<Node> = {}): Node => ({ ...baseEntities.node, systemRole: null, id, title: id, ...over });
export const bit = (id: string, parentId: string, over: Partial<Bit> = {}): Bit =>
  ({ ...baseEntities.bit, priority: null, status: "active", id, title: id, parentId, ...over });
export const chunk = (id: string, parentId: string, over: Partial<Chunk> = {}): Chunk =>
  ({ ...baseEntities.chunk, status: "incomplete", id, title: id, parentId, order: 0, ...over });
/** 10 June 2026 is a Wednesday. */
export const june = (day: number, hour = 0, minute = 0) => new Date(2026, 5, day, hour, minute).getTime();
export const allDay = (day: number) => ({ deadline: june(day), deadlineAllDay: true });
export const timed = (day: number, hour: number) => ({ deadline: june(day, hour), deadlineAllDay: false });

/** A made-up account, the same for the same number. */
export function madeUpAccount(seed: number, sizes = { nodes: 12, bits: 30, chunks: 30 }) {
  let state = seed * 2654435761;
  const upTo = (n: number) => {
    state = (Math.imul(state ^ (state >>> 15), 2246822507) + 0x9e3779b9) | 0;
    return ((state ^ (state >>> 13)) >>> 0) % n;
  };
  const pick = <T,>(values: readonly T[]) => values[upTo(values.length)];
  const due = () => pick([{ deadline: null, deadlineAllDay: false }, allDay(8 + upTo(5)), timed(8 + upTo(5), pick([0, 9, 15]))]);
  const cell = () => ({ x: upTo(4), y: upTo(3) });
  const gone = () => pick([{}, {}, {}, {}, {}, {}, { deletedAt: 1 }, { archivedAt: 1 }]);
  const nodes: Node[] = [node("inbox", { systemRole: "inbox", ...allDay(9) }), node("archive", { systemRole: "archive_view" })];
  for (let i = 0; i < sizes.nodes; i += 1) {
    const above = i < 3 ? null : `n${upTo(i)}`;
    nodes.push(node(`n${i}`, { parentId: above, level: above === null ? 0 : 1, ...cell(), ...due(), ...gone() }));
  }
  // Now and then two projects are each inside the other, or one is in a project that is not there.
  if (upTo(3) === 0) nodes.push(node("loop-a", { parentId: "loop-b", ...due() }), node("loop-b", { parentId: "loop-a" }));
  if (upTo(3) === 0) nodes.push(node("left", { parentId: "not-there", ...due() }));
  const parents = nodes.map(({ id }) => id).filter((id) => id !== "archive");
  const bits = Array.from({ length: sizes.bits }, (_, i) =>
    bit(`b${i}`, pick(parents), { ...cell(), ...due(), ...gone(), priority: pick([null, "high", "mid", "low"]), status: pick(["active", "active", "active", "complete"]) }),
  );
  const chunks = Array.from({ length: sizes.chunks }, (_, i) => {
    const { deadline, deadlineAllDay } = due();
    return chunk(`c${i}`, pick(bits).id, { order: upTo(4), time: deadline, timeAllDay: deadlineAllDay, status: pick(["incomplete", "incomplete", "complete"]) });
  });
  return { nodes, bits, chunks };
}
