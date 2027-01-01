import { NODE_TITLE_MAX_LENGTH } from "@/lib/constants";

// The one menu of each item kind and state (SPEC §Item menus and Grid keyboard, "One menu per kind and
// state"; Phase 60). The kind and state choose the rows, never the surface that opens them. A row the
// kind never supports is absent; one unavailable only now is dimmed with its reason.

export type MenuAction =
  | "open"
  | "edit"
  | "favorite"
  | "unfavorite"
  | "complete"
  | "reopen"
  | "promote"
  | "archive"
  | "trash"
  | "new-node"
  | "new-bit"
  | "restore"
  | "delete";

export type DimReason = "deepest" | "title-too-long";

export interface MenuRow {
  action: MenuAction;
  /** A separator stands before the row. */
  separated?: true;
  /** Shown but unavailable now, with why. */
  dim?: DimReason;
}

export type MenuSubject =
  | { kind: "node"; builtIn: true }
  | { kind: "node"; builtIn: false; isFavorite: boolean }
  /** `parentLevel`: the level of the Node whose Grid holds the Bit. `inWindow`: its own task window. */
  | { kind: "bit"; complete: boolean; title: string; parentLevel: number; inWindow?: boolean }
  /** `parentLevel`: the level of the Node whose Grid the empty cell is in, `null` on Home. */
  | { kind: "cell"; parentLevel: number | null }
  | { kind: "trashed" };

/** A Node at this level holds Bits only: a Node made there would be too deep. */
const DEEPEST_NODE_LEVEL = 2;

function promoteRow(title: string, parentLevel: number): MenuRow {
  // The depth first: shortening the title would not help there.
  if (parentLevel >= DEEPEST_NODE_LEVEL) return { action: "promote", dim: "deepest" };
  if (title.length > NODE_TITLE_MAX_LENGTH) return { action: "promote", dim: "title-too-long" };
  return { action: "promote" };
}

export function menuRows(subject: MenuSubject): MenuRow[] {
  switch (subject.kind) {
    case "node":
      if (subject.builtIn) return [{ action: "open" }];
      return [
        { action: "open" },
        { action: "edit" },
        { action: subject.isFavorite ? "unfavorite" : "favorite" },
        { action: "archive", separated: true },
        { action: "trash" },
      ];
    case "bit": {
      const promote = promoteRow(subject.title, subject.parentLevel);
      const trash: MenuRow = { action: "trash", separated: true };
      // The window already opens, edits the title and completes.
      if (subject.inWindow) return [promote, trash];
      return [{ action: "open" }, { action: "edit" }, { action: subject.complete ? "reopen" : "complete" }, promote, trash];
    }
    case "cell":
      if (subject.parentLevel === null) return [{ action: "new-node" }];
      if (subject.parentLevel >= DEEPEST_NODE_LEVEL) return [{ action: "new-bit" }];
      return [{ action: "new-node" }, { action: "new-bit" }];
    case "trashed":
      return [{ action: "restore" }, { action: "delete", separated: true }];
  }
}
