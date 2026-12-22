import { MouseSensor, TouchSensor, type SensorProps, type TouchSensorOptions } from "@dnd-kit/core";

// The Grid's drag sensors (SPEC §Item menus and Grid keyboard, "Touch"; Phase 60, Task 287). A press
// is shared by the drag and the item menu, so the sensor decides once which of the two it was.

/** How far a held finger may drift and still be a press in place; also the lift's tolerance. */
export const TOUCH_HOLD = { delay: 250, tolerance: 5 } as const;

/**
 * The touch drag, whose lifted press released in place is not a drop: the drag is cancelled, so
 * nothing is written, and the pressed element gets a `contextmenu` event at the press, which opens
 * its menu. A finger that ever passed the tolerance was dragging, wherever it comes back to.
 */
export class HoldTouchSensor extends TouchSensor {
  constructor(props: SensorProps<TouchSensorOptions>) {
    const target = props.event.target;
    const { clientX, clientY } = (props.event as TouchEvent).touches[0];
    const press = new AbortController();
    let lifted = false;
    let moved = false;

    super({
      ...props,
      onStart: (coordinates) => {
        lifted = true;
        props.onStart(coordinates);
      },
      onMove: (coordinates) => {
        moved ||= Math.hypot(coordinates.x - clientX, coordinates.y - clientY) > TOUCH_HOLD.tolerance;
        props.onMove(coordinates);
      },
      onCancel: () => {
        press.abort();
        props.onCancel();
      },
      onEnd: () => {
        press.abort();
        if (!lifted || moved) return props.onEnd();
        props.onCancel();
        // After the drag's own end, so the menu opens over a card that is back in its cell.
        setTimeout(() =>
          target?.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX, clientY })),
        );
      },
    });

    const during = { capture: true, signal: press.signal };
    // The browser's own long press would open the menu under a card that is still lifted.
    document.addEventListener(
      "contextmenu",
      (event) => {
        event.preventDefault();
        event.stopPropagation();
      },
      during,
    );
    // No click follows a press in place: it could land on the menu's first row.
    document.addEventListener(
      "touchend",
      (event) => {
        if (lifted && !moved && event.cancelable) event.preventDefault();
      },
      { ...during, passive: false },
    );
  }
}

// On a Mac a Ctrl+click is a right-click; elsewhere it is an ordinary press.
const opensMenu = ({ ctrlKey }: MouseEvent) => ctrlKey && /mac/i.test(navigator.platform);

/** The mouse drag, which a press that opens the menu never starts. */
export class GridMouseSensor extends MouseSensor {
  static activators = MouseSensor.activators.map(({ eventName, handler }) => ({
    eventName,
    handler: ((event, options) => !opensMenu(event.nativeEvent) && handler(event, options)) as typeof handler,
  }));
}
