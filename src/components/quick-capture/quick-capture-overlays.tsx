"use client";

import { Launcher } from "@/components/launcher/launcher";
import { ScratchModal } from "@/components/quick-capture/scratch-modal";
import { useIdeaRequestEnd } from "@/hooks/use-open-idea";
import { useInbox } from "@/hooks/use-inbox";
import { useQuickCaptureStore } from "@/stores/quick-capture-store";
import { useTriageStore } from "@/stores/triage-store";

export function QuickCaptureOverlays() {
  const activeOverlay = useQuickCaptureStore((state) => state.activeOverlay);
  const closeAll = useQuickCaptureStore((state) => state.closeAll);
  const requestScratchSelection = useTriageStore(
    (state) => state.requestScratchSelection,
  );
  const { inboxNodeId, createScratchBit } = useInbox();
  useIdeaRequestEnd();

  return (
    <>
      <Launcher onCreateIdea={createScratchBit} />
      <ScratchModal
        open={activeOverlay === "scratch"}
        onCaptured={requestScratchSelection}
        onClose={closeAll}
        onSubmit={createScratchBit}
        inboxNodeId={inboxNodeId}
      />
    </>
  );
}
