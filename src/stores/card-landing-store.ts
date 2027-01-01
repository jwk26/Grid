"use client";

import { create } from "zustand";

/** A project's card that was let go on the Favorites, until its write has ended: they keep its place open so long. */
export const useCardLandingStore = create<{ landing: { id: string; place: number } | null }>(() => ({ landing: null }));
