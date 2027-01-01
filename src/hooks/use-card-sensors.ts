"use client";

import { KeyboardCode, useSensor, useSensors } from "@dnd-kit/core";
import { GridKeyboardSensor, GridMouseSensor, HoldTouchSensor, TOUCH_HOLD } from "@/lib/dnd-sensors";
import { gridKeyboardCoordinates } from "@/lib/grid-dnd";

/** How a card of a Grid and an item of the Calendar is lifted: the press is shared with its menu and its click. */
export function useCardSensors() {
  return useSensors(
    useSensor(GridMouseSensor, {
      activationConstraint: { distance: 8 },
    }),
    useSensor(HoldTouchSensor, {
      activationConstraint: TOUCH_HOLD,
    }),
    useSensor(GridKeyboardSensor, {
      // `Enter` opens the focused card, so only `Space` lifts it (SPEC Architecture Decision 12).
      keyboardCodes: {
        start: [KeyboardCode.Space],
        cancel: [KeyboardCode.Esc],
        end: [KeyboardCode.Space, KeyboardCode.Enter, KeyboardCode.Tab],
      },
      coordinateGetter: gridKeyboardCoordinates,
    }),
  );
}
