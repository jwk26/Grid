"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { ProjectIcon } from "@/components/icons/project-icons";
import { SidebarEntry } from "@/components/layout/sidebar-entry";
import { useRailPage } from "@/hooks/use-rail-focus";
import { useSidebarCopy } from "@/lib/copy/sidebar";
import { isFocusFree } from "@/lib/grid-stop";
import { favoriteHref, favoriteStop, shownFavorites } from "@/lib/utils/favorites";
import type { Node } from "@/types";
import { FavoritesDrawer } from "./favorites-drawer";

type FavoritesPartProps = {
  /** In their order; `null` until they are read. */
  favorites: readonly Node[] | null;
  /** The projects above the one in view. */
  idsAbove: ReadonlySet<string>;
  onNavigate: (href: string) => void;
  pathname: string;
  /** How many show at most. */
  places: number;
};

/**
 * The Favorites on the rail (SPEC §Favorites): as many as have a place, dotted slots for the room left, and the
 * others behind the drawer's button. Each fills the place of another as they come and go, for the focus too.
 */
export function FavoritesPart({ favorites, idsAbove, onNavigate, pathname, places }: FavoritesPartProps) {
  const copy = useSidebarCopy();
  const page = useRailPage();
  const partRef = useRef<HTMLDivElement>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const { shown, more, slots } = shownFavorites(favorites?.length ?? 0, places);
  if (more === 0 && isDrawerOpen) setIsDrawerOpen(false);

  // The open drawer goes with its last row, and Radix leaves the focus on nothing.
  const before = useRef({ isDrawerOpen, page });
  useLayoutEffect(() => {
    const { isDrawerOpen: wasOpen, page: wasOn } = before.current;
    before.current = { isDrawerOpen, page };
    if (!wasOpen || more > 0 || wasOn !== page || !isFocusFree()) return;
    [...(partRef.current?.querySelectorAll<HTMLElement>('[data-sidebar-key="favorite"]') ?? [])].at(-1)?.focus();
  }, [isDrawerOpen, more, page]);

  return (
    <div ref={partRef} data-rail-places="" data-slot="sidebar-favorites">
      {favorites?.slice(0, shown).map(({ id, title, icon, color }) => (
        <SidebarEntry
          key={id}
          data-inside={idsAbove.has(id) ? "" : undefined}
          drawing={<ProjectIcon color={color} name={icon} />}
          isCurrent={pathname === favoriteHref(id)}
          label={title}
          onClick={() => onNavigate(favoriteHref(id))}
          railStop={favoriteStop(id)}
          sidebarKey="favorite"
        />
      ))}
      {favorites === null
        ? null
        : Array.from({ length: slots }, (_, index) => {
            // Named by its place, which the next Favorite takes. Its press comes with the chooser (Task 333).
            const stop = `slot:${shown + index}`;
            return <SidebarEntry key={stop} label={copy.favoriteSlot} railStop={stop} sidebarKey="slot" />;
          })}
      {favorites !== null && more > 0 ? (
        <FavoritesDrawer
          favorites={favorites.slice(shown)}
          idsAbove={idsAbove}
          isOpen={isDrawerOpen}
          onNavigate={onNavigate}
          onOpenChange={setIsDrawerOpen}
          pathname={pathname}
        />
      ) : null}
    </div>
  );
}
