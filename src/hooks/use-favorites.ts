"use client";

import { useCallback, useEffect, useState } from "react";
import { getDataStore, liveRead } from "@/lib/db/datastore";
import { dropReportedFailure } from "@/lib/db/write-failure";
import { favoritePlaces, favoritesOf, type FavoritePlace } from "@/lib/utils/favorites";
import type { Node } from "@/types";

const setFavorite = async (id: string, place: FavoritePlace): Promise<void> => {
  const dataStore = await getDataStore();
  await dataStore.setFavorite(id, place).catch(dropReportedFailure);
};

/**
 * The account's Favorites, live and in order (SPEC §Favorites); `null` until they are read. A place
 * counts from 0 among the *other* Favorites. A failure puts the order back and shows its own toast.
 */
export function useFavorites() {
  const [favorites, setFavorites] = useState<Node[] | null>(null);

  useEffect(() => {
    const subscription = liveRead(async (dataStore) => favoritesOf(await dataStore.getAllActiveNodes())).subscribe({
      next: setFavorites,
      error: (error) => console.error(error),
    });
    return () => subscription.unsubscribe();
  }, []);

  /** Without a place it becomes the last one shown. */
  const add = useCallback(
    (id: string, place?: number) => setFavorite(id, place ?? { lastOf: favoritePlaces(window.innerHeight) }),
    [],
  );
  const move = useCallback((id: string, place: number) => setFavorite(id, place), []);
  const remove = useCallback((id: string) => setFavorite(id, null), []);

  return { favorites, add, move, remove };
}
