// The parts catalog (SPEC Routes "Parts catalog"; DESIGN_TOKENS Visual Stage Contract): development
// only. The `.dev.tsx` page extension exists only in `next dev` (next.config.ts `pageExtensions`), so
// a production build has no /dev/parts route at all: it answers HTTP 404 and the catalog's code is
// not bundled (checked by the marker in ./catalog.tsx, as the state switch does).
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { PartsCatalog } from "./catalog";

export default function PartsCatalogPage() {
  // The catalog is the first redrawn screen: its parts show the device language (Task 280 Q3).
  return (
    <RedrawnScreen>
      <PartsCatalog />
    </RedrawnScreen>
  );
}
