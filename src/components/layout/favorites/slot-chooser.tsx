"use client";

import { useId, useState } from "react";
import { ParentPicker } from "@/components/item-window/parent-field";
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { PopoverContent } from "@/components/ui/popover";
import { isWindowFocusWanted } from "@/lib/bit-window-focus";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { pickCopy } from "@/lib/copy/resource";
import { useSidebarCopy } from "@/lib/copy/sidebar";
import { isFocusFree, isGridEntryWanted } from "@/lib/grid-stop";
import { isImeComposing } from "@/lib/locale/composition";
import { RAIL_MENU_GAP } from "@/lib/rail-edge";
import { useLanguage } from "@/stores/locale-store";

type SlotChooserProps = {
  onChoose: (projectId: string) => void;
  /** Gives the focus to the slot, or to what stands in its place. */
  onGiveBack: () => void;
  /** Whether a press is on the slot it hangs from, which answers it itself. */
  isOwnSlot: (target: Element) => boolean;
};

/** The projects that are no Favorites yet, under a search field, beside a dotted slot (SPEC §Favorites, By a dotted slot). */
export function SlotChooser({ onChoose, onGiveBack, isOwnSlot }: SlotChooserProps) {
  const copy = useSidebarCopy();
  const titleId = useId();
  return (
    <PopoverContent
      align="start"
      aria-labelledby={titleId}
      // It goes at once: the slot it hangs from may go with it, and it would fade out in a corner of the window.
      className="w-(--chooser-width) overflow-hidden p-0 data-[state=closed]:animate-none!"
      collisionPadding={8}
      onCloseAutoFocus={(event) => {
        event.preventDefault();
        // Something else has it, or a Grid or a task window on its way will take it.
        if (isFocusFree() && !isGridEntryWanted() && !isWindowFocusWanted()) onGiveBack();
      }}
      // In the middle of a syllable it ends that alone.
      onEscapeKeyDown={(event) => {
        if (isImeComposing(event)) event.preventDefault();
      }}
      onInteractOutside={(event) => {
        if (event.target instanceof Element && isOwnSlot(event.target)) event.preventDefault();
      }}
      side="right"
      sideOffset={RAIL_MENU_GAP}
    >
      <RedrawnScreen>
        <div data-slot="sidebar-chooser">
          <h2 data-slot="sidebar-chooser-title" id={titleId}>
            {copy.chooserTitle}
          </h2>
          <Picker noneLeft={copy.noneToChoose} onChoose={onChoose} />
        </div>
      </RedrawnScreen>
    </PopoverContent>
  );
}

/** Drawn with each opening, so nothing typed is kept. */
function Picker({ noneLeft, onChoose }: { noneLeft: string; onChoose: (projectId: string) => void }) {
  const language = useLanguage();
  const [text, setText] = useState("");
  return (
    <ParentPicker
      copy={pickCopy(ITEM_WINDOW_COPY, language)}
      forFavorites={{ noneLeft }}
      language={language}
      onChoose={onChoose}
      onTextChange={setText}
      text={text}
    />
  );
}
