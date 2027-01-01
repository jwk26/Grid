import { KeyboardCode, type CollisionDetection, type KeyboardCoordinateGetter } from "@dnd-kit/core";
import { GridKeyboardSensor } from "@/lib/dnd-sensors";
import { favoritePlaceAt } from "@/lib/favorite-places";

// A Favorite's own drag (SPEC §Favorites, Dragging), in a context of its own: what it is over is a place among the
// other Favorites, or `out` of them, each a target of its own, so that the drag hears of a new one.

export type FavoriteTarget = number | "out";

export const favoriteDropId = (target: FavoriteTarget): string => `favorite-place:${target}`;

/**
 * The place of the one move by key that there can be. The library moves by coordinates, and scrolls a list in place of
 * a step; a place is told here.
 */
let keyPlace: { at: number; last: number } | null = null;
export const beginKeyPlace = (at: number, last: number): void => void (keyPlace = { at, last });
export const endKeyPlace = (): void => void (keyPlace = null);

export const favoriteKeyCoordinates: KeyboardCoordinateGetter = (event, { currentCoordinates }) => {
  const step = event.code === KeyboardCode.Down ? 1 : event.code === KeyboardCode.Up ? -1 : 0;
  if (step === 0 || keyPlace === null) return;
  event.preventDefault();
  const at = Math.min(Math.max(keyPlace.at + step, 0), keyPlace.last);
  if (at === keyPlace.at) return;
  keyPlace = { ...keyPlace, at };
  // Sideways, which scrolls no list: only so that the library asks again what is under it.
  return { x: currentCoordinates.x + step, y: currentCoordinates.y };
};

export const favoriteCollisionDetection: CollisionDetection = ({ active, droppableContainers, pointerCoordinates }) => {
  const target = keyPlace?.at ?? (pointerCoordinates && favoritePlaceAt(pointerCoordinates, String(active.data.current?.id)));
  const droppableContainer = target === null ? undefined : droppableContainers.find(({ id }) => id === favoriteDropId(target));
  return droppableContainer ? [{ id: droppableContainer.id, data: { droppableContainer, value: 0 } }] : [];
};

const hasModifier = ({ altKey, ctrlKey, metaKey, shiftKey }: KeyboardEvent): boolean => altKey || ctrlKey || metaKey || shiftKey;

/** Of `Space` alone: with a modifier a key has another meaning, as `Ctrl+Enter` for the menu. */
export class FavoriteKeyboardSensor extends GridKeyboardSensor {
  static activators = GridKeyboardSensor.activators.map(({ eventName, handler }) => ({
    eventName,
    handler: ((event, options, context) => !hasModifier(event.nativeEvent) && handler(event, options, context)) as typeof handler,
  }));
}

/** While one is held: `Esc` ends the drag and nothing under it, and a key with a modifier does nothing. */
export function guardKeys(event: KeyboardEvent): void {
  if (event.key === "Escape") return event.preventDefault();
  if (!hasModifier(event) || ![" ", "Enter", "F10"].includes(event.key)) return;
  event.preventDefault();
  event.stopImmediatePropagation();
}
