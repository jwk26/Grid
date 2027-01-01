"use client";

import { useDndContext } from "@dnd-kit/core";
import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { liveRead, type DataStore } from "@/lib/db/datastore";
import { isGridDropData, type GridDropData } from "@/lib/grid-dnd";
import { dropAnswer, type DropAnswer, type DropCard, type DropFacts } from "@/lib/utils/drop-answer";
import type { Node } from "@/types";

/** What `dropAnswer` judges by, from the account snapshot. */
export async function readDropFacts(
  store: Pick<DataStore, "getAllActiveNodes" | "getAllActiveBits" | "getTrashedItems" | "getArchivedItems">,
): Promise<DropFacts> {
  const [nodes, bits, trashed, archived] = await Promise.all([
    store.getAllActiveNodes(),
    store.getAllActiveBits(),
    store.getTrashedItems(),
    store.getArchivedItems(),
  ]);
  return { nodes: [...nodes, ...trashed.nodes, ...archived.nodes], bits };
}

/** The facts as they change, while a card is dragged; `null` otherwise and until they are read. */
export function useDropFacts(isDragging: boolean): DropFacts | null {
  const [facts, setFacts] = useState<DropFacts | null>(null);
  useEffect(() => {
    if (!isDragging) return;
    const subscription = liveRead(readDropFacts).subscribe({
      next: setFacts,
      error: (error) => console.error("useDropFacts liveQuery error:", error),
    });
    return () => {
      subscription.unsubscribe();
      setFacts(null);
    };
  }, [isDragging]);
  return facts;
}

const DropAnswerContext = createContext<DropAnswer | null>(null);
const FavoriteCardContext = createContext<Node | null>(null);

const ANY_PLACE: GridDropData = { kind: "grid-favorite-drop", place: 0 };

/**
 * One answer for everything that shows where the dragged card goes, the Grid and the path. It stands inside the
 * `DndContext`. `card` is the one that was lifted: the library forgets a card that leaves the page.
 */
export function DropAnswerProvider({ card, facts, children }: { card: DropCard | null; facts: DropFacts | null; children: ReactNode }) {
  const { activatorEvent, over } = useDndContext();
  const target = over?.data.current;
  /** No key leads from the Grid to the Favorites. */
  const isByKey = activatorEvent?.type === "keydown";
  const { id, type } = card ?? {};
  const answer = useMemo(
    () => (id && type && facts ? dropAnswer({ id, type }, isGridDropData(target) ? target : undefined, facts) : null),
    [id, type, facts, target],
  );
  const favoriteCard = useMemo(
    () => (id && type && facts && !isByKey && dropAnswer({ id, type }, ANY_PLACE, facts).kind === "favorite" ? (facts.nodes.find((node) => node.id === id) ?? null) : null),
    [id, type, facts, isByKey],
  );
  return (
    <DropAnswerContext value={answer}>
      <FavoriteCardContext value={favoriteCard}>{children}</FavoriteCardContext>
    </DropAnswerContext>
  );
}

/** What a drop would do now; `null` while nothing is dragged. */
export const useDropAnswer = (): DropAnswer | null => useContext(DropAnswerContext);

/** The project whose card is dragged by pointer, while it can become a Favorite. */
export const useFavoriteCard = (): Node | null => useContext(FavoriteCardContext);
