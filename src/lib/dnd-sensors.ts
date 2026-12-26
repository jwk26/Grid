import { KeyboardSensor, MouseSensor, TouchSensor, type KeyboardSensorOptions, type MouseSensorOptions, type SensorProps, type TouchSensorOptions } from "@dnd-kit/core";
import { swallowNextClick } from "@/lib/press";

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

/**
 * The mouse drag, which a press that opens the menu never starts. Cancelled while the button is held, it leaves no
 * click behind: that would open the card under the pointer, or complete the task whose circle was pressed.
 */
export class GridMouseSensor extends MouseSensor {
  constructor(props: SensorProps<MouseSensorOptions>) {
    let lifted = false;
    super({
      ...props,
      onStart: (coordinates) => {
        lifted = true;
        props.onStart(coordinates);
      },
      onCancel: () => {
        if (lifted) swallowNextClick();
        props.onCancel();
      },
    });
  }

  static activators = MouseSensor.activators.map(({ eventName, handler }) => ({
    eventName,
    handler: ((event, options) => !opensMenu(event.nativeEvent) && handler(event, options)) as typeof handler,
  }));
}

/**
 * The keyboard drag. The library's own goes on until one of its keys, whatever else the user does: a
 * window opened by mouse would then open over a lifted card, and a `Space` typed in it would drop the card.
 * Here a press by pointer, the focus going elsewhere or a step back in the history cancels the drag, and
 * goes on itself.
 */
export class GridKeyboardSensor extends KeyboardSensor {
  constructor(props: SensorProps<KeyboardSensorOptions>) {
    const drag = new AbortController();
    super({
      ...props,
      onCancel: () => {
        drag.abort();
        props.onCancel();
      },
      onEnd: () => {
        drag.abort();
        props.onEnd();
      },
    });
    // The library's handler, private in its types; it also prevents the event it is given, so not the press.
    const cancel = () => (this as unknown as { handleCancel: (event: Event) => void }).handleCancel(new Event("cancel"));
    const during = { capture: true, signal: drag.signal };
    for (const type of ["pointerdown", "popstate"]) window.addEventListener(type, cancel, during);
    const card = props.activeNode.node.current;
    window.addEventListener("focusin", (event) => !card?.contains(event.target as Node) && cancel(), during);
  }
}
