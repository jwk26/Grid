import type { Node } from "@/types";

// The account's Nodes as the rail in view read them last (`use-favorites.ts`). The Grid, the Calendar and Trash each
// draw a rail of their own: the next one starts with them, or its Favorites would blink. They go with the user
// (`user-change.ts`), and when no rail is in view.

let read: Node[] | null = null;

export const lastFavoriteNodes = (): Node[] | null => read;
export const keepFavoriteNodes = (nodes: Node[]) => void (read = nodes);
export const forgetFavoriteNodes = () => void (read = null);
