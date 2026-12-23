"use client";

import { useState, type ReactElement, type ReactNode } from "react";
import { RedrawnScreen, useScreenCopy } from "@/components/layout/redrawn-screen";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { dropKeyRepeats } from "@/components/ui/menu-part";
import { COMMON_COPY } from "@/lib/copy/common";
import { MENU_COPY } from "@/lib/copy/menu";
import { TRASH_BOLD, TRASH_COPY } from "@/lib/copy/trash";

// The two questions that Trash still asks (SPEC §Route: `/trash`, "From Phase 60"): what they delete
// cannot be brought back. They speak the device's language over a screen that is not redrawn yet.

/** What goes: one item of this kind, or everything in Trash. */
type Doomed = "node" | "bit" | "scratch" | "all";

const DELETE_BODY: Readonly<Record<Exclude<Doomed, "all">, keyof typeof TRASH_BOLD>> = {
  node: "deleteNodeBody",
  bit: "deleteBitBody",
  scratch: "deleteScratchBody",
};

/** The text with these words of it in bold. */
function withBold(text: string, words: readonly string[]): ReactNode {
  const parts = text.split(new RegExp(`(${words.join("|")})`));
  return parts.map((part, index) => (words.includes(part) ? <strong key={index} className="font-bold">{part}</strong> : part));
}

function Question({ what, onConfirm }: { what: Doomed; onConfirm: () => void }) {
  const common = useScreenCopy(COMMON_COPY);
  const menu = useScreenCopy(MENU_COPY);
  const trash = useScreenCopy(TRASH_COPY);
  const bold = useScreenCopy(TRASH_BOLD);
  const isAll = what === "all";
  return (
    <>
      <AlertDialogHeader>
        <AlertDialogTitle>{isAll ? trash.emptyTitle : trash.deleteTitle}</AlertDialogTitle>
        <AlertDialogDescription>{isAll ? trash.emptyBody : withBold(trash[DELETE_BODY[what]], bold[DELETE_BODY[what]])}</AlertDialogDescription>
      </AlertDialogHeader>
      <AlertDialogFooter>
        <AlertDialogCancel>{common.cancel}</AlertDialogCancel>
        <AlertDialogAction variant="danger" onClick={onConfirm}>
          {isAll ? trash.emptyAction : menu.deletePermanently}
        </AlertDialogAction>
      </AlertDialogFooter>
    </>
  );
}

/**
 * The button (its one child) that asks before it deletes. The focus starts on Cancel, and the `Enter` that
 * pressed the button answers nothing while it is held.
 */
export function TrashConfirm({
  children,
  what,
  busy,
  onConfirm,
}: {
  children: ReactElement;
  what: Doomed;
  /** The answer is on its way: the button asks nothing. */
  busy: boolean;
  onConfirm: () => void;
}) {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <AlertDialog open={isOpen} onOpenChange={(next) => setIsOpen(next && !busy)}>
      <AlertDialogTrigger asChild onKeyDown={dropKeyRepeats}>
        {children}
      </AlertDialogTrigger>
      <AlertDialogContent onKeyDown={dropKeyRepeats} tone="stop">
        <RedrawnScreen>
          <Question onConfirm={onConfirm} what={what} />
        </RedrawnScreen>
      </AlertDialogContent>
    </AlertDialog>
  );
}
