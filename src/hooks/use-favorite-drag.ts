"use client";

import { KeyboardCode, useSensor, useSensors, type DragEndEvent, type DragOverEvent, type DragStartEvent } from "@dnd-kit/core";
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { useEscapeLayer } from "@/hooks/use-escape-layers";
import { moveFavorite, removeFavorite } from "@/hooks/use-favorites";
import { GridMouseSensor, HoldTouchSensor, TOUCH_HOLD } from "@/lib/dnd-sensors";
import { favoriteAnnouncements } from "@/lib/drag-announcements";
import { beginKeyPlace, endKeyPlace, favoriteCollisionDetection, favoriteKeyCoordinates, FavoriteKeyboardSensor, guardKeys, type FavoriteTarget } from "@/lib/favorite-dnd";
import { MOVE_COPY } from "@/lib/copy/move";
import { pickCopy } from "@/lib/copy/resource";
import { useLanguage } from "@/stores/locale-store";
import { useToastAnchorStore } from "@/stores/toast-anchor-store";
import type { Node } from "@/types";

const MOUSE = { activationConstraint: { distance: 8 } };
const TOUCH = { activationConstraint: TOUCH_HOLD };
const KEYBOARD = {
  keyboardCodes: { start: [KeyboardCode.Space], cancel: [KeyboardCode.Esc], end: [KeyboardCode.Space, KeyboardCode.Enter, KeyboardCode.Tab] },
  coordinateGetter: favoriteKeyCoordinates,
};

/** The rail and the drawer scroll up and down; sideways the rail could, over what is hidden at its edge. */
const AUTO_SCROLL = { threshold: { x: 0, y: 0.2 } };

/** What is held: the Favorite as it was lifted, which may go meanwhile, and where the press was; by key it has none. */
export type HeldFavorite = { favorite: Node; page: string; press: { x: number; y: number } | null };

/** Where a press began, by mouse or by touch. */
function pressOf(event: Event): HeldFavorite["press"] {
  const point = "touches" in event ? (event as TouchEvent).touches[0] : (event as MouseEvent);
  return event.type === "keydown" ? null : { x: point.clientX, y: point.clientY };
}

/**
 * The drag of a Favorite (SPEC §Favorites, Dragging). `order`: all of them. A drop is one request, and none when the
 * Favorite has gone, the page has changed or the place is its own.
 */
export function useFavoriteDrag(order: readonly Node[], onDrop: (held: HeldFavorite, target: FavoriteTarget | null) => void) {
  const language = useLanguage();
  const [held, setHeld] = useState<HeldFavorite | null>(null);
  const [over, setOver] = useState<FavoriteTarget | null>(null);
  /** Dropped, until the new order shows or the write has ended: the others stay as they made way. */
  const [landing, setLanding] = useState<{ id: string; order: string; target: FavoriteTarget } | null>(null);
  const isMounted = useRef(false);
  const sensors = useSensors(useSensor(GridMouseSensor, MOUSE), useSensor(HoldTouchSensor, TOUCH), useSensor(FavoriteKeyboardSensor, KEYBOARD));
  const ids = order.map(({ id }) => id).join();
  if (landing !== null && landing.order !== ids) setLanding(null);

  const isHeld = held !== null;
  useEscapeLayer(isHeld, "favorite-drag");
  const setDragActive = useToastAnchorStore((state) => state.setDragActive);
  // Toasts and balloons ask the store, and Trash has no other owner that would clear it.
  useLayoutEffect(() => {
    if (!isHeld) return;
    setDragActive(true);
    return () => setDragActive(false);
  }, [isHeld, setDragActive]);
  useEffect(() => {
    if (!isHeld) return;
    const until = new AbortController();
    const during = { capture: true, signal: until.signal };
    window.addEventListener("keydown", guardKeys, during);
    // The library takes the release of any button for the drop.
    window.addEventListener("mouseup", (event) => event.button !== 0 && event.stopImmediatePropagation(), during);
    // A step back ends a move by key already; `Esc` is the library's own way to cancel the others.
    window.addEventListener("popstate", () => document.dispatchEvent(new KeyboardEvent("keydown", { code: "Escape", key: "Escape" })), during);
    return () => until.abort();
  }, [isHeld]);
  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
      endKeyPlace();
    };
  }, []);

  function onDragStart({ active, activatorEvent }: DragStartEvent) {
    // A finger gives no focus, and the focus goes with what is moved.
    if (activatorEvent.target instanceof Element) activatorEvent.target.closest<HTMLElement>("[data-rail-stop]")?.focus({ preventScroll: true });
    const index = order.findIndex(({ id }) => id === active.data.current?.id);
    if (index === -1) return;
    const press = pressOf(activatorEvent);
    if (press === null) beginKeyPlace(index, order.length - 1);
    setLanding(null);
    setOver(press === null ? index : null);
    setHeld({ favorite: order[index], page: window.location.pathname, press });
  }

  function finish(target: FavoriteTarget | null) {
    endKeyPlace();
    setHeld(null);
    setOver(null);
    // The library tells of a release that comes after the page has gone, too.
    if (held === null || !isMounted.current) return;
    const { id } = held.favorite;
    const index = order.findIndex((favorite) => favorite.id === id);
    const isSent = target !== null && target !== index && index !== -1 && held.page === window.location.pathname;
    onDrop(held, isSent ? target : null);
    if (!isSent) return;
    const sent = { id, order: ids, target };
    setLanding(sent);
    void (target === "out" ? removeFavorite(id) : moveFavorite(id, target)).finally(() => setLanding((now) => (now === sent ? null : now)));
  }

  const accessibility = useMemo(
    () => ({ announcements: favoriteAnnouncements(language), screenReaderInstructions: { draggable: pickCopy(MOVE_COPY, language).favoriteHowTo } }),
    [language],
  );
  const contextProps = {
    accessibility,
    autoScroll: AUTO_SCROLL,
    collisionDetection: favoriteCollisionDetection,
    onDragCancel: () => finish(null),
    onDragEnd: ({ over: last }: DragEndEvent) => finish((last?.data.current?.place as FavoriteTarget | undefined) ?? null),
    onDragOver: ({ over: next }: DragOverEvent) => setOver((next?.data.current?.place as FavoriteTarget | undefined) ?? null),
    onDragStart,
    sensors,
  };
  return { contextProps, held, landing, over };
}
