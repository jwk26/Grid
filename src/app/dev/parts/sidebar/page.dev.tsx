// The parts catalog's page of the rail (Task 324). Development only, as ../page.dev.tsx.
import { Suspense } from "react";
import { SidebarCatalog } from "./sidebar-catalog";

export default function PartsSidebarPage() {
  return (
    <Suspense fallback={null}>
      <SidebarCatalog />
    </Suspense>
  );
}
