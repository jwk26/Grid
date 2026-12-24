"use client";

// The idea window, held still (Task 302): its one line empty, and with a reason. The real one opens with the
// button; its place, veil and keys are only there.

import { NotebookPen } from "lucide-react";
import { useScreenCopy } from "@/components/layout/redrawn-screen";
import { Button } from "@/components/ui/button";
import { ReasonLine } from "@/components/ui/reason-line";
import { COMMON_COPY } from "@/lib/copy/common";
import { ITEM_WINDOW_COPY } from "@/lib/copy/item-window";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";

export function IdeaWindowSpecimens() {
  const { escKey, addIdea } = useScreenCopy(COMMON_COPY);
  const copy = useScreenCopy(ITEM_WINDOW_COPY);
  const windows = [
    { id: "empty", placeholder: copy.ideaPlaceholder },
    { id: "b", placeholder: "떠오르는 생각 한 줄" },
    { id: "c", placeholder: "적어 두기" },
    { id: "refused", placeholder: copy.ideaPlaceholder, text: "세탁소에서 옷 찾아오기", reason: copy.ideaLimit },
  ];
  return (
    <div className="grid w-[688px] gap-6 rounded-[10px] bg-white p-6">
      {windows.map(({ id, placeholder, text = "", reason }) => (
        <div key={id} data-kind="idea" data-specimen={`idea-${id}`} data-surface="window">
          <div data-slot="launcher-input">
            <NotebookPen aria-hidden="true" />
            <input aria-label={placeholder} placeholder={placeholder} readOnly type="text" value={text} />
            <kbd data-part="key">{escKey}</kbd>
          </div>
          {reason ? <ReasonLine>{reason}</ReasonLine> : null}
          <footer data-slot="launcher-footer">
            <span>
              <kbd data-part="key">↵</kbd>
              <span data-slot="hint">{copy.saveToIdeas}</span>
            </span>
            <span>{copy.placeLater}</span>
          </footer>
        </div>
      ))}
      <Button variant="normal" onClick={(event) => useQuickCaptureStore.getState().openIdeaWindow(event.currentTarget)}>
        {addIdea}
      </Button>
    </div>
  );
}
