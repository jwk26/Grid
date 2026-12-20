// The parts catalog's action parts page (Task 281): button, field and reason in every state their
// slots allow. Development only, as ../page.dev.tsx.
import { RedrawnScreen } from "@/components/layout/redrawn-screen";
import { ActionsCatalog } from "./actions-catalog";

export default function PartsActionsPage() {
  return (
    <RedrawnScreen>
      <ActionsCatalog />
    </RedrawnScreen>
  );
}
