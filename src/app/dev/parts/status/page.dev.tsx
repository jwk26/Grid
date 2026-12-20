// The parts catalog's loader, date picker and scroll page (Task 282). Development only, as
// ../page.dev.tsx.
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { StatusCatalog } from "./status-catalog";

export default function PartsStatusPage() {
  return (
    <RedrawnScreen>
      <StatusCatalog />
    </RedrawnScreen>
  );
}
