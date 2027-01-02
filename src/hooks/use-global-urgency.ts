"use client";

import { useEffect, useState } from "react";
import { useNow } from "@/hooks/use-now";
import { liveRead } from "@/lib/db/datastore";
import { getNodeCounts } from "@/lib/utils/completion";
import { normalizeDeadlineForComparison } from "@/lib/utils/deadline";
import { getUrgencyLevel, mostUrgent } from "@/lib/utils/urgency";
import type { Bit, Node, UrgencyLevel } from "@/types";

type Deadline = { deadline: number; allDay: boolean };

const NO_DEADLINES: readonly Deadline[] = [];

/** The deadlines that can be urgent: not of an idea, a complete Bit, a built-in Node or a Node with everything done. */
function getOpenDeadlines(nodes: readonly Node[], bits: readonly Bit[]): Deadline[] {
  const counts = getNodeCounts(nodes, bits);
  const isActive = (item: Node | Bit) => item.deletedAt === null && item.archivedAt === null;
  const inboxes = new Set(nodes.filter(({ systemRole }) => systemRole === "inbox").map(({ id }) => id));
  const open = [
    ...bits.filter((bit) => isActive(bit) && !inboxes.has(bit.parentId) && bit.status !== "complete"),
    ...nodes.filter((node) => isActive(node) && node.systemRole === null && !counts.get(node.id)?.allDone),
  ];
  return open.flatMap(({ deadline, deadlineAllDay }) => (deadline === null ? [] : [{ deadline, allDay: deadlineAllDay }]));
}

/**
 * The most urgent level in the account, for the dot on the sidebar's Calendar button (SCHEMA Key Queries,
 * Global urgency); null when nothing is urgent. Projects of Home count like any other.
 */
export function useGlobalUrgency(): UrgencyLevel {
  const [deadlines, setDeadlines] = useState(NO_DEADLINES);

  useEffect(() => {
    const subscription = liveRead(async (dataStore) => {
      const [nodes, bits] = await Promise.all([dataStore.getAllActiveNodes(), dataStore.getAllActiveBits()]);
      return getOpenDeadlines(nodes, bits);
    }).subscribe({
      next: setDeadlines,
      error: (err) => console.error("useGlobalUrgency liveQuery error:", err),
    });

    return () => subscription.unsubscribe();
  }, []);

  const now = useNow(deadlines.map(({ deadline, allDay }) => normalizeDeadlineForComparison(deadline, allDay)));
  return mostUrgent(deadlines.map(({ deadline, allDay }) => getUrgencyLevel(deadline, allDay, now)));
}
