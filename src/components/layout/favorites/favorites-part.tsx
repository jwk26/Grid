"use client";

import { DndContext } from "@dnd-kit/core";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { ProjectIcon } from "@/components/icons/project-icons";
import { FavoriteMenu, type SendProject } from "@/components/layout/favorites/favorite-menu";
import { SidebarEntry } from "@/components/layout/sidebar-entry";
import { Popover, PopoverAnchor } from "@/components/ui/popover";
import { addFavorite } from "@/hooks/use-favorites";
import { useDropAnswer, useFavoriteCard } from "@/hooks/use-drop-answer";
import { useFavoriteDrag } from "@/hooks/use-favorite-drag";
import { shrinkAway, useFavoriteMotion, type LetGo } from "@/hooks/use-favorite-motion";
import { useClosesWithPage, useRailPage } from "@/hooks/use-rail-focus";
import { COMMON_COPY } from "@/lib/copy/common";
import { pickCopy } from "@/lib/copy/resource";
import { useSidebarCopy } from "@/lib/copy/sidebar";
import { isFocusFree, isGridEntryWanted } from "@/lib/grid-stop";
import { reachRailEdge } from "@/lib/rail-edge";
import { DRAWER_ROWS } from "@/lib/favorite-places";
import { focusRailStop } from "@/lib/rail-stop";
import { favoriteHref, favoriteStop, shownFavorites } from "@/lib/utils/favorites";
import { useCardLandingStore } from "@/stores/card-landing-store";
import { useLanguage } from "@/stores/locale-store";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import type { Node } from "@/types";
import { FavoriteTargets, HeldOne } from "./favorite-drag";
import { CardPlaces, Gap, GAP, LitWords, makeWay, nameOf, withSource } from "./favorite-signals";
import { FavoritesDrawer } from "./favorites-drawer";
import { SlotChooser } from "./slot-chooser";

type FavoritesPartProps = {
  /** In their order; `null` until they are read. */
  favorites: readonly Node[] | null;
  /** The projects above the one in view. */
  idsAbove: ReadonlySet<string>;
  onNavigate: (href: string) => void;
  onSend: SendProject;
  pathname: string;
  /** How many show at most. */
  places: number;
};

/** How long something is held on the drawer's button before it opens, so that one that only passes over it does not open it, how soon it closes as the pointer leaves, and after a drop in it. */
const SPRING_MS = 100;
const LEAVE_MS = 300;
const LANDED_MS = 1000;

const NONE: readonly Node[] = [];

/** Of a stop on the rail, or of a row in the drawer, whose stop is the id alone. */
const favoriteIdOf = (stop: string): string => stop.replace(/^favorite:/, "");

/** A dotted slot's place in the rail's Tab stop: it is named by its place, which the next Favorite takes. */
const slotStop = (place: number) => `slot:${place}`;

/**
 * The Favorites on the rail (SPEC §Favorites): as many as have a place, dotted slots for the room left, and the
 * others behind the drawer's button. Each fills the place of another as they come and go, for the focus too.
 */
export function FavoritesPart({ favorites, idsAbove, onNavigate, onSend, pathname, places }: FavoritesPartProps) {
  const copy = useSidebarCopy();
  const page = useRailPage();
  const partRef = useRef<HTMLDivElement>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { shown, more, slots } = shownFavorites(favorites?.length ?? 0, places);
  if (more === 0 && isDrawerOpen) setIsDrawerOpen(false);
  /** The project whose card is dragged, and where it would go. */
  const card = useFavoriteCard();
  const answer = useDropAnswer();
  const cardLanding = useCardLandingStore((state) => state.landing);
  const { addToFavorites } = pickCopy(COMMON_COPY, useLanguage());
  const openEditWindow = useQuickCaptureStore((state) => state.openEditWindow);

  /** The slot whose press opened the chooser. Taken meanwhile, the chooser hangs from the next one; with none left it goes. */
  const [pressed, setPressed] = useState<number | null>(null);
  const isPressOpen = pressed !== null && slots > 0;
  if (pressed !== null && !isPressOpen) setPressed(null);
  const openSlot = isPressOpen ? Math.min(Math.max(pressed, shown), shown + slots - 1) : null;
  /** New with each press that opens it, so that one still in the page is never taken up again, text and all, without the focus. */
  const [opening, setOpening] = useState(0);
  /** The slot it hung from last, which gets the focus once it has gone. */
  const lastSlot = useRef(0);
  useLayoutEffect(() => {
    if (openSlot !== null) lastSlot.current = openSlot;
  }, [openSlot]);
  useClosesWithPage(openSlot !== null, () => setPressed(null));
  function choose(projectId: string) {
    if (openSlot === null) return;
    setPressed(null);
    void addFavorite(projectId, { lastOf: places });
  }

  const order = favorites ?? NONE;
  const heldRef = useRef<HTMLDivElement>(null);
  /** The one that was dropped, and where it was let go. */
  const letGoRef = useRef<LetGo | null>(null);
  /** Held on the button for a moment, by pointer, it opens, so that a place in it can be chosen (user, 2027-01-01). */
  const [isSprung, setIsSprung] = useState(false);
  /** Dropped last; and whether its move opened the drawer. */
  const moved = useRef<{ id: string; hasOpened: boolean } | null>(null);
  const { contextProps, held, landing, over } = useFavoriteDrag(order, (dropped, target) => {
    const chip = heldRef.current;
    if (chip === null) return;
    const box = chip.getBoundingClientRect();
    letGoRef.current = { id: dropped.favorite.id, x: box.left + box.width / 2, y: box.top + box.height / 2 };
    if (target === null) setIsSprung(false);
    if (target === "out") shrinkAway(chip);
    // The move opened the drawer, and stays in it.
    const hasOpened = dropped.press === null && typeof target === "number" && target >= places && !isDrawerOpen;
    moved.current = { id: dropped.favorite.id, hasOpened };
    if (hasOpened) setIsDrawerOpen(true);
  });
  /** By key it goes on into the drawer, which opens for it and closes again behind it. */
  const isOpenForMove = held?.press === null && typeof over === "number" && over >= places && more > 0;
  const cardPlace = card !== null && answer?.kind === "favorite" ? answer.place : cardLanding !== null && !order.some(({ id }) => id === cardLanding.id) ? cardLanding.place : null;
  const isDragged = card !== null || held !== null;
  const isOverDrawer = held?.press !== null && [card === null ? null : cardPlace, held === null ? null : over].some((target) => typeof target === "number" && target >= places);
  useEffect(() => {
    if (isSprung === isOverDrawer) return;
    const timer = setTimeout(() => setIsSprung(isOverDrawer), isOverDrawer ? SPRING_MS : isDragged ? LEAVE_MS : LANDED_MS);
    return () => clearTimeout(timer);
  }, [isSprung, isOverDrawer, isDragged]);
  const isOpen = isDrawerOpen || isOpenForMove || (isSprung && more > 0);
  /** The Favorite that is dragged, or on its way: it stays in its list unseen, since the press and the focus are on it. */
  const source = order.find(({ id }) => id === (held?.favorite.id ?? landing?.id)) ?? null;
  const rows = source !== null ? makeWay(order, source.id, held === null ? landing!.target : (over ?? order.indexOf(source))) : cardPlace !== null ? makeWay(order, null, cardPlace) : order;
  const onRail = rows.slice(0, places);
  const inDrawer = rows.slice(places);
  const openSlots = shownFavorites(rows.length, places).slots;
  /** Of its own drag it says how many were there: the last one is not gone before it is let go. */
  const count = source === null ? inDrawer.length : more;
  const sourceIndex = source === null ? -1 : order.indexOf(source);
  const isBright = card !== null || held !== null;

  useFavoriteMotion(partRef, favorites === null ? null : onRail.map(nameOf), page, places, letGoRef, held !== null || landing !== null);

  // The focus goes with a Favorite between the rail and the drawer: moved there, or brought back by a refusal.
  const focused = useRef<{ id: string; isInDrawer: boolean; element: Element } | null>(null);
  function track(element: Element | null) {
    const stop = element instanceof HTMLElement ? element.dataset.railStop : undefined;
    const isInDrawer = element?.closest(DRAWER_ROWS) != null;
    focused.current =
      element instanceof HTMLElement && stop !== undefined && (isInDrawer || element.dataset.sidebarKey === "favorite") ? { id: favoriteIdOf(stop), isInDrawer, element } : null;
  }
  // The open drawer goes with its last row, and Radix leaves the focus on nothing.
  const before = useRef({ isDrawerOpen, page });
  useLayoutEffect(() => {
    const { isDrawerOpen: wasOpen, page: wasOn } = before.current;
    before.current = { isDrawerOpen, page };
    // On the rail it stays there, in the place of the one that went.
    if (focused.current?.isInDrawer === false) return;
    if (!wasOpen || more > 0 || wasOn !== page || !isFocusFree() || isGridEntryWanted()) return;
    [...(partRef.current?.querySelectorAll<HTMLElement>('[data-rail-stop][data-sidebar-key="favorite"]') ?? [])].at(-1)?.focus();
  }, [isDrawerOpen, more, page]);

  useLayoutEffect(() => {
    const was = focused.current;
    const index = was === null ? -1 : order.findIndex(({ id }) => id === was.id);
    if (was === null || held !== null) return;
    if (index === -1) return track(document.activeElement);
    const isInDrawer = index >= places;
    if (isInDrawer === was.isInDrawer) return;
    // One that only made room, or took it, leaves the focus to what stands in its place now.
    if (was.id !== moved.current?.id) return track(document.activeElement);
    focused.current = null;
    const rows = document.querySelector(DRAWER_ROWS);
    // The list that it left may have passed the focus on already.
    if (!isFocusFree() && !partRef.current?.contains(document.activeElement) && !rows?.contains(document.activeElement)) return;
    const stops = [...((isInDrawer ? rows : partRef.current)?.querySelectorAll<HTMLElement>("[data-rail-stop]") ?? [])];
    const stop = stops.find(({ dataset }) => dataset.railStop === (isInDrawer ? was.id : favoriteStop(was.id)));
    (stop ?? partRef.current?.querySelector<HTMLElement>('[data-rail-stop="drawer"]'))?.focus();
    if (!isInDrawer) setIsDrawerOpen(false);
  }, [order, held, places]);

  // A drawer that opened for a move that was never made, as offline, closes again.
  useLayoutEffect(() => {
    if (held !== null || landing !== null || moved.current?.hasOpened !== true) return;
    const { id } = moved.current;
    moved.current = { id, hasOpened: false };
    if (order.findIndex((favorite) => favorite.id === id) < places) setIsDrawerOpen(false);
  }, [held, landing, order, places]);

  return (
    <>
      <CardPlaces count={Math.max(order.length + 1, places)} />
      <DndContext {...contextProps} id="favorite-move">
        <FavoriteTargets count={order.length} isDrawerOpen={isOpen} places={places} />
        <div
          ref={partRef}
          data-lit={card !== null ? "" : undefined}
          data-rail-places=""
          data-slot="sidebar-favorites"
          // The open drawer's rows too: React hands up what happens in it.
          onBlur={({ target }) => {
            // Not for one that goes from the page with the focus.
            if (target.isConnected && document.hasFocus() && document.activeElement !== target) focused.current = null;
          }}
          onFocus={({ target }) => {
            // Passed on by the list that it left: where it went is settled below.
            if (focused.current?.element.isConnected !== false) track(target);
          }}
        >
          {card !== null ? <LitWords partRef={partRef}>{addToFavorites}</LitWords> : null}
          {withSource(onRail, sourceIndex < places ? source : null, order).map((favorite) => {
            if (favorite === GAP) return <Gap key="gap" />;
            const { id, title, icon, color } = favorite;
            const isCurrent = pathname === favoriteHref(id);
            const open = () => {
              setIsDrawerOpen(false);
              onNavigate(favoriteHref(id));
            };
            return (
              <FavoriteMenu
                key={id}
                favorite={favorite}
                place={order.indexOf(favorite)}
                isOnScreen={isCurrent || idsAbove.has(id)}
                onEdit={() => openEditWindow({ kind: "node", ...favorite }, favoriteStop(id))}
                onOpen={open}
                onSend={onSend}
              >
                {(menu) => (
                  <SidebarEntry
                    {...menu}
                    data-origin={favorite === source ? "" : undefined}
                    data-inside={idsAbove.has(id) ? "" : undefined}
                    drawing={<ProjectIcon color={color} name={icon} />}
                    isBright={isBright}
                    isCurrent={isCurrent}
                    label={title}
                    onClick={open}
                    railStop={favoriteStop(id)}
                    sidebarKey="favorite"
                  />
                )}
              </FavoriteMenu>
            );
          })}
          {favorites === null ? null : (
            <Popover open={openSlot !== null} onOpenChange={(isOpen) => !isOpen && setPressed(null)}>
              {Array.from({ length: openSlots }, (_, index) => {
                const place = onRail.length + index;
                const isOpen = place === openSlot;
                return (
                  <div key={slotStop(place)} className="relative flex">
                    <SidebarEntry
                      aria-expanded={isOpen}
                      aria-haspopup="dialog"
                      isBright={isBright}
                      isOpen={isOpen}
                      label={copy.favoriteSlot}
                      onClick={() => {
                        setPressed(isOpen ? null : place);
                        if (!isOpen) setOpening((count) => count + 1);
                      }}
                      railStop={slotStop(place)}
                      sidebarKey="slot"
                    />
                    {isOpen ? (
                      <PopoverAnchor asChild>
                        <span ref={reachRailEdge} aria-hidden="true" className="pointer-events-none absolute inset-0" />
                      </PopoverAnchor>
                    ) : null}
                  </div>
                );
              })}
              <SlotChooser
                key={opening}
                isOwnSlot={(target) => openSlot !== null && target.closest(`[data-rail-stop="${slotStop(openSlot)}"]`) !== null}
                onChoose={choose}
                onGiveBack={() => focusRailStop(slotStop(lastSlot.current))}
              />
            </Popover>
          )}
          {count > 0 ? (
            <FavoritesDrawer
              count={count}
              order={order}
              rows={inDrawer}
              source={sourceIndex >= places ? source : null}
              idsAbove={idsAbove}
              isBright={isBright}
              isOpen={isOpen}
              isComing={more === 0}
              isTaking={!isOpen && more > 0 && inDrawer.includes(GAP)}
              onNavigate={onNavigate}
              onSend={onSend}
              onOpenChange={(next) => {
                setIsDrawerOpen(next);
                if (!next) setIsSprung(false);
              }}
              onUse={() => {
                if (!isSprung) return;
                setIsDrawerOpen(true);
                setIsSprung(false);
              }}
              pathname={pathname}
            />
          ) : null}
        </div>
        {held !== null ? <HeldOne held={held} heldRef={heldRef} isOut={over === "out"} /> : null}
      </DndContext>
    </>
  );
}
