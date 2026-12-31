import type { UrgencyLevel } from "@/types";

/**
 * The mark of a deadline at the corner of an entry (DESIGN_TOKENS "Parts (Phase 70)"): a dot, past it a pill with "!".
 * Its host says it in its own name; the look is in `parts.css`.
 */
export function Signal({ urgency }: { urgency: UrgencyLevel }) {
  if (urgency === null) return null;
  return (
    <span aria-hidden="true" data-part="signal" data-urgency={urgency}>
      {urgency === "overdue" ? "!" : null}
    </span>
  );
}
