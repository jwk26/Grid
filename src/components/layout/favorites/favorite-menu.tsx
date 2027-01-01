"use client";

import type { KeyboardEvent, ReactNode, RefCallback } from "react";
import { useFavoriteHandle } from "@/components/layout/favorites/favorite-drag";
import { RailMenu, type RailMenuEntry } from "@/components/layout/rail-menu";
import { addFavorite, removeFavorite } from "@/hooks/use-favorites";
import type { useSendProject } from "@/hooks/use-send-project";
import type { MenuAction } from "@/lib/menus/item-menu";
import type { Node } from "@/types";

export type SendProject = ReturnType<typeof useSendProject>;

/** What the entry or the row puts on its button: its menu, and how it is dragged. */
export type FavoriteEntry = Omit<RailMenuEntry, "ref"> & {
  ref: RefCallback<HTMLButtonElement>;
  "aria-roledescription": string;
  describedBy: string;
};

type FavoriteMenuProps = {
  favorite: Node;
  /** Among the Favorites, from 0. */
  place: number;
  /** Its page is in view, or one under it. */
  isOnScreen: boolean;
  /** In the drawer, whose rows show their title beside the menu. */
  isRow?: boolean;
  /** The same as a click. */
  onOpen: () => void;
  onEdit: () => void;
  onSend: SendProject;
  children: (entry: FavoriteEntry) => ReactNode;
};

/** A Favorite with its project's menu and its drag, on the rail and in the drawer (SPEC §Favorites, A Favorite's own menu). */
export function FavoriteMenu({ favorite, place, isOnScreen, isRow, onOpen, onEdit, onSend, children }: FavoriteMenuProps) {
  const { setNodeRef, listeners, roleDescription, describedBy } = useFavoriteHandle(favorite, place);
  function run(action: MenuAction) {
    switch (action) {
      case "open":
        return onOpen();
      case "edit":
        return onEdit();
      case "favorite":
        return void addFavorite(favorite.id);
      case "unfavorite":
        return void removeFavorite(favorite.id);
      case "archive":
      case "trash":
        return onSend(action, favorite, isOnScreen);
    }
  }
  return (
    <RailMenu
      hasTrashKey={false}
      isAtPointer={isRow}
      label={favorite.title}
      onRun={run}
      subject={{ kind: "node", builtIn: false, isFavorite: favorite.favoriteOrder !== null }}
    >
      {({ ref, onKeyDown, ...menu }) =>
        children({
          ...listeners,
          ...menu,
          ref: (element) => {
            ref.current = element;
            setNodeRef(element);
          },
          onKeyDown: (event: KeyboardEvent<HTMLButtonElement>) => {
            onKeyDown(event);
            listeners?.onKeyDown?.(event);
          },
          "aria-roledescription": roleDescription,
          describedBy,
        })
      }
    </RailMenu>
  );
}
