import { useScreenCopy } from "@/components/layout/redrawn-screen";
import { GRID_COPY } from "@/lib/copy/grid";

/** NEW on a card that was made in this tab (SPEC Grid cards); beside a deadline in a small cell its dot alone. */
export function NewMark() {
  return (
    <span data-kind="new" data-part="tag">
      <span>{useScreenCopy(GRID_COPY).newItem}</span>
    </span>
  );
}
