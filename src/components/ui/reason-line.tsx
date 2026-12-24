import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";

/**
 * The refusal line (DESIGN_TOKENS Visual Stage Contract, "Parts (Phases 64 and 65)"): why nothing was saved, in
 * the window that asked. Drawn only while there is a reason, so it takes no space before, and announced as it
 * comes. `id` lets the field name it with `aria-describedby`.
 */
export function ReasonLine({ id, children }: { id?: string; children: ReactNode }) {
  return (
    <p data-part="reason" data-slot="reason-line" data-tone="fail" id={id} role="alert">
      <CircleAlert aria-hidden="true" />
      <span>{children}</span>
    </p>
  );
}
