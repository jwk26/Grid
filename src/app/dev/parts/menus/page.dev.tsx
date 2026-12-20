// The parts catalog's menu and toast page (Task 282): every state their slots allow. Development
// only, as ../page.dev.tsx.
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { MenusCatalog } from "./menus-catalog";

export default function PartsMenusPage() {
  return (
    <RedrawnScreen>
      <MenusCatalog />
    </RedrawnScreen>
  );
}
