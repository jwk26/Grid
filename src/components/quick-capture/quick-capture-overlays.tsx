"use client";

import { Launcher } from "@/components/launcher/launcher";
import { EntrySurface } from "@/components/quick-capture/entry-surface";
import { IdeaWindow } from "@/components/quick-capture/idea-window";
import { useIdeaRequestEnd } from "@/hooks/use-open-idea";
import { useInbox } from "@/hooks/use-inbox";
import { useTriageStore } from "@/stores/triage-store";

/** What opens over any page to find or write something down: the `+` menu, the launcher and the idea window. */
export function QuickCaptureOverlays() {
  const requestScratchSelection = useTriageStore((state) => state.requestScratchSelection);
  const { createScratchBit } = useInbox();
  useIdeaRequestEnd();

  return (
    <>
      <EntrySurface />
      <Launcher onCreateIdea={createScratchBit} />
      <IdeaWindow onCaptured={requestScratchSelection} onCreateIdea={createScratchBit} />
    </>
  );
}
