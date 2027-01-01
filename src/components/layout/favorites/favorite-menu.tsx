"use client";

import type { ReactNode } from "react";
import { RailMenu, type RailMenuEntry } from "@/components/layout/rail-menu";
import { addFavorite, removeFavorite } from "@/hooks/use-favorites";
import type { useSendProject } from "@/hooks/use-send-project";
import type { MenuAction } from "@/lib/menus/item-menu";
import type { Node } from "@/types";

export type SendProject = ReturnType<typeof useSendProject>;

type FavoriteMenuProps = {
  favorite: Node;
  /** Its page is in view, or one under it. */
  isOnScreen: boolean;
  /** In the drawer, whose rows show their title beside the menu. */
  isRow?: boolean;
  /** The same as a click. */
  onOpen: () => void;
  onEdit: () => void;
  onSend: SendProject;
  children: (entry: RailMenuEntry) => ReactNode;
};

/** A Favorite with its project's menu, on the rail and in the drawer (SPEC §Favorites, A Favorite's own menu). */
export function FavoriteMenu({ favorite, isOnScreen, isRow, onOpen, onEdit, onSend, children }: FavoriteMenuProps) {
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
      {children}
    </RailMenu>
  );
}
