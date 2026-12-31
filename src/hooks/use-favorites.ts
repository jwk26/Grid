"use client";

import { useEffect, useMemo, useState } from "react";
import { getDataStore, liveRead } from "@/lib/db/datastore";
import { dropReportedFailure } from "@/lib/db/write-failure";
import { favoritePlaces, favoritesOf, type FavoritePlace } from "@/lib/utils/favorites";
import type { Node } from "@/types";

const setFavorite = async (id: string, place: FavoritePlace): Promise<void> => {
  const dataStore = await getDataStore();
  await dataStore.setFavorite(id, place).catch(dropReportedFailure);
};

/** Without a place it becomes the last one shown. */
export const addFavorite = (id: string, place?: number) => setFavorite(id, place ?? { lastOf: favoritePlaces(window.innerHeight) });
export const moveFavorite = (id: string, place: number) => setFavorite(id, place);
export const removeFavorite = (id: string) => setFavorite(id, null);

/**
 * What the rail in view has read. The Grid, the Calendar and Trash each draw a rail of their own: the next one
 * starts with it, or its Favorites would blink. With no rail in view it goes, so it never reaches another account.
 */
let read: Node[] | null = null;
let readers = 0;

/**
 * The account's Favorites, live and in order (SPEC §Favorites), and the Nodes they were found in; `null` until they
 * are read. The three writes above need no read of their own. A place counts from 0 among the *other* Favorites. A
 * failure puts the order back and shows its own toast.
 */
export function useFavorites() {
  const [nodes, setNodes] = useState(() => read);

  useEffect(() => {
    readers += 1;
    const subscription = liveRead((dataStore) => dataStore.getAllActiveNodes()).subscribe({
      next: (next) => {
        read = next;
        setNodes(next);
      },
      error: (error) => console.error(error),
    });
    return () => {
      subscription.unsubscribe();
      readers -= 1;
      // The rail that takes this one's place counts itself right after.
      setTimeout(() => {
        if (readers === 0) read = null;
      });
    };
  }, []);

  return { nodes, favorites: useMemo(() => (nodes === null ? null : favoritesOf(nodes)), [nodes]) };
}
