const MOST_SHOWN = 99;

/**
 * A number at the corner of an entry (DESIGN_TOKENS "Parts (Phase 70)"), nothing at 0. It tells how many are kept
 * and warns of nothing, so it looks the same at every number (user, 2026-12-31). Its host says the number in
 * its own name; the look is in `parts.css`.
 */
export function Count({ value }: { value: number }) {
  if (value <= 0) return null;
  return (
    <span aria-hidden="true" data-part="count">
      {value > MOST_SHOWN ? `${MOST_SHOWN}+` : value}
    </span>
  );
}
