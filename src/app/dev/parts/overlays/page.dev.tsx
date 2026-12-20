// The parts catalog's overlay parts page (Task 281): dialog, alert, popover and tooltip in every
// state their slots allow. Development only, as ../page.dev.tsx.
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { OverlaysCatalog } from "./overlays-catalog";

export default function PartsOverlaysPage() {
  return (
    <RedrawnScreen>
      <OverlaysCatalog />
    </RedrawnScreen>
  );
}
